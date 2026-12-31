// The page's time, moved by hand. Playwright's clock holds timers, dates and animation frames; CSS animations and videos
// keep Chrome's own time, so they're paused and moved by the same amount. The scripts are strings because they run in the
// page. Stepping animations and waiting for the paint are adapted from scriptcam (THIRD_PARTY.md).
import type { Box } from '../lib/take.ts';
import type { BrowserContext, CDPSession, Page, Request } from 'playwright';

/** Runs before the page's own code: keeps Chrome's real frame callback, and makes chance repeat. The clock put over the page's own
 *  (Playwright's) gives way after every timer with a real timer of no length, which Chrome makes 4 ms once a few have followed each
 *  other. A busy page has dozens in a frame, so those go by message instead, which doesn't wait. */
const PREPARE = `(() => {
  window.__filmFrame = window.requestAnimationFrame.bind(window);
  const timer = window.setTimeout.bind(window);
  const next = [];
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => next.shift()();
  window.setTimeout = (f, ms, ...with_) => (ms || typeof f !== 'function' ? timer(f, ms, ...with_) : (next.push(() => f(...with_)), port2.postMessage(0), 0));
  let seed = 20261219;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})()`;

/** Runs before the page's own code, once its clock is held: the page draws once for each step, at the step's own time. Playwright's
 *  clock draws every 16 ms instead, and a video frame is 16.7, so every 24th frame held two of the page's and whatever a script moved
 *  jumped. A page inside this one that can't be reached keeps Playwright's. */
export const FRAMES = `(() => {
  try { void window.top.document; } catch { return; }
  const waiting = (window.__filmWaiting = new Map());
  let last = 0;
  window.requestAnimationFrame = f => (waiting.set(++last, f), last);
  window.cancelAnimationFrame = id => void waiting.delete(id);
})()`;

export const STEP = `(async (step, seen) => {
  const seeks = [];
  const draw = w => {
    try { void w.document; } catch { return; }
    // One asked for while these run is for the next step, and one called off by another doesn't run.
    for (const id of [...(w.__filmWaiting?.keys() ?? [])]) {
      const f = w.__filmWaiting.get(id);
      if (!w.__filmWaiting.delete(id)) continue;
      try { f(w.performance.now()); } catch (error) { w.reportError(error); }
    }
    for (let i = 0; i < w.frames.length; i++) draw(w.frames[i]);
  };
  draw(window);
  const visit = w => {
    let doc;
    try { doc = w.document; } catch { return; }
    if (!doc) return;
    const held = (w.__filmHeld ??= new WeakSet());
    for (const a of doc.getAnimations()) {
      if (!held.has(a)) {
        if (a.playState !== 'running') continue;
        a.pause();
        held.add(a);
        a.currentTime = Math.min(Number(a.currentTime ?? 0), step);
        continue;
      }
      if (a.playState !== 'paused') { held.delete(a); continue; }
      const at = Number(a.currentTime ?? 0) + step * a.playbackRate;
      const end = a.effect?.getComputedTiming().endTime;
      if (typeof end === 'number' && Number.isFinite(end) && at >= end) { held.delete(a); a.finish(); }
      else a.currentTime = at;
    }
    for (const v of doc.querySelectorAll('video')) {
      if (!v.__filmHeld) {
        if (v.paused || v.readyState < 2) continue;
        v.__filmHeld = true;
        v.__filmPause = v.pause.bind(v);
        v.pause = () => { v.__filmHeld = false; delete v.pause; v.__filmPause(); };
        v.__filmPause();
      }
      const next = v.currentTime + (step / 1000) * v.playbackRate;
      if (v.duration && next >= v.duration && !v.loop) { v.__filmHeld = false; delete v.pause; v.currentTime = v.duration; continue; }
      seeks.push(new Promise(done => { v.addEventListener('seeked', done, { once: true }); }));
      v.currentTime = v.duration ? next % v.duration : next;
    }
    for (let i = 0; i < w.frames.length; i++) visit(w.frames[i]);
  };
  visit(window);
  // Off camera nobody sees it drawn, and a big page can take a tenth of a second to.
  if (!seen) return;
  const frame = window.__filmFrame;
  await Promise.all(seeks);
  if (frame) await new Promise(done => frame(() => frame(done)));
})`;

const within = <T>(ms: number, work: Promise<T>) =>
  new Promise<T | undefined>((resolve, reject) => {
    const timer = setTimeout(() => resolve(undefined), ms);
    work.then(v => (clearTimeout(timer), resolve(v)), e => (clearTimeout(timer), reject(e)));
  });

export type Clock = {
  /** Moves the page on, and waits until it's drawn, unless it's off camera. */
  step(ms: number, seen?: boolean): Promise<void>;
  shoot(): Promise<Buffer>;
};

/** Waits, with the page's clock held, for what it has asked for: a slow load takes no time in the video. Recordings stream for as
 *  long as they play, so they aren't waited for, and neither is anything that takes longer than `most` ms. */
export function arrivals(page: Page, most = 5000) {
  const coming = new Map<Request, number>();
  page.on('request', r => void (['media', 'eventsource', 'websocket', 'ping'].includes(r.resourceType()) || coming.set(r, Date.now())));
  page.on('requestfinished', r => void coming.delete(r));
  page.on('requestfailed', r => void coming.delete(r));
  const arrived = async () => {
    while (coming.size) {
      while (coming.size) {
        for (const [r, asked] of coming) if (Date.now() - asked > most) coming.delete(r);
        await page.waitForTimeout(15);
      }
      // What arrived may ask for more.
      await page.waitForTimeout(60);
    }
  };
  /** Waits until it has asked for nothing for half a second. A page whose recordings never stop streaming is quiet too. */
  const quiet = async (most = 20_000) => {
    for (let since = Date.now(), end = since + most; Date.now() - since < 500 && Date.now() < end; await page.waitForTimeout(50)) {
      if (!coming.size) continue;
      await arrived();
      since = Date.now();
    }
  };
  return { arrived, quiet };
}

/** Before any page opens: the page's clock starts at `at`. */
export async function holdTime(context: BrowserContext, at: Date) {
  await context.addInitScript(PREPARE);
  await context.clock.install({ time: at });
}

/** Once the clock is held, before the page to film opens: it draws only as it's stepped. */
export const holdFrames = (context: BrowserContext) => context.addInitScript(FRAMES);

export async function takeClock(context: BrowserContext, page: Page, density: number): Promise<Clock> {
  const { width, height } = page.viewportSize()!;
  const session: CDPSession = await context.newCDPSession(page);
  const picture = async (how: { format: 'jpeg'; quality: number; clip?: Box & { scale: number } }) => {
    const taken = await within(8000, session.send('Page.captureScreenshot', how));
    if (!taken) throw new Error('Chrome stopped drawing the page.');
    return Buffer.from(taken.data, 'base64');
  };
  let shot: Buffer | undefined;
  /** The page as a small picture, once it has held still for a frame. */
  let still: Buffer | undefined;
  return {
    async step(ms, seen = true) {
      await context.clock.runFor(ms);
      await within(4000, session.send('Runtime.evaluate', { expression: `${STEP}(${ms}, ${seen})`, awaitPromise: true }));
    },
    async shoot() {
      // Much of a video is a page holding still. A small picture is quick to take, so while those stay the same the last one stands.
      if (still && shot) {
        if (still.equals(await picture({ format: 'jpeg', quality: 100 }))) return shot;
        still = undefined;
      }
      // Asked for with no clip, Chrome gives one pixel for each CSS pixel, however dense the page is drawn.
      const { cssVisualViewport: seen } = await session.send('Page.getLayoutMetrics');
      const clip = { x: seen.pageX, y: seen.pageY, width, height, scale: density };
      const now = await picture({ format: 'jpeg', quality: 95, clip });
      if (shot?.equals(now)) still = await picture({ format: 'jpeg', quality: 100 });
      shot = now;
      return shot;
    },
  };
}
