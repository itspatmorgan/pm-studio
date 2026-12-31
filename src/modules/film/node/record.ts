// Films a take: opens the page with its clock held, then plays the script. Each thing the script does is spread over
// frames, and for each the page is drawn and moved on. What's done with the drawing is the caller's: nothing is written here.
import { chromium, type Locator } from 'playwright';
import { along, ease, frameMs, travel } from '../motion.ts';
import type { Box, Kit, Point, Size, Step, Take, Target, Track } from '../lib/take.ts';
import { type Hearing, hearPage } from './sound.ts';
import { arrivals, holdFrames, holdTime, takeClock } from './clock.ts';

// Chrome draws as soon as it's asked. By default it waits for the screen's next refresh, and a frame of video asks several times.
const ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'];

export const launch = () =>
  chromium.launch({ channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH, args: ARGS }).catch(() => chromium.launch());

/** How far the page moves at a time off camera, in ms: as often as a slow screen draws, so what moves by the frame still lands where it would. */
const OFF = 32;

export const viewportOf = (take: Take): Size => take.viewport ?? { width: 1920, height: 1080 };

const isLocator = (t: Target): t is Locator => 'boundingBox' in t;

export type Filming = {
  base: string;
  fps: number;
  /** Pixels for each CSS pixel. */
  density: number;
  /** Takes pictures at half that. The page itself is drawn the same, since one drawn small can differ. */
  half: boolean;
  /** Called for every frame, at its time in ms. `shoot` draws the page; a frame that isn't wanted needn't be. */
  frame(shoot: () => Promise<Buffer>, ms: number, track: Track): Promise<void>;
  /** Called once at the end with what the page played, for a take that records it: stereo samples, at sound.ts's rate. */
  heard?(samples: Buffer): Promise<void>;
  /** Called when the script fails, with a picture of the page as it was. Answers with where it's kept. */
  failed?(picture: Buffer): string;
};

export async function record(take: Take, { base, fps, density, half, frame, heard, failed }: Filming): Promise<Track> {
  const viewport: Size = viewportOf(take);
  const track: Track = { version: 1, fps, half, viewport, camera: take.camera ?? 'still', touch: take.touch ?? false, pointer: [], steps: [], marks: [], problems: [] };

  const browser = await launch();
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: density, colorScheme: take.theme ?? 'light' });
    const start = new Date(take.at ?? '2026-06-15T15:00:00Z');
    await holdTime(context, start);
    const hearing: Hearing | undefined = take.sound && heard ? await hearPage(context, (typeof take.sound === 'object' ? take.sound.seconds : undefined) ?? 120) : undefined;
    const page = await context.newPage();
    // Filming changes nothing: a canvas is told it saved, and any other change to a file is refused.
    await context.route('**/__studio/write', route => route.fulfill({ json: { version: 'filmed' } }));
    await context.route(/\/__studio\/(op|prototype)/, route => (route.request().method() === 'GET' ? route.continue() : route.abort()));
    await take.before?.(page);
    const { arrived, quiet } = arrivals(page);
    const problem = (text: string) => track.problems.includes(text) || track.problems.push(text);

    // Once to warm it up, so that what's filmed is a page whose files are all here.
    const address = new URL(take.address, base);
    if (take.theme) address.searchParams.set('studio-theme', take.theme);
    if (take.alone) address.searchParams.set('studio-frame', 'immersive');
    // A page is open once its document is; a slow recording or font shouldn't hold it, or stop the take.
    const open = async (href: string) => {
      await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 90_000 });
      await quiet();
    };
    await open(address.href);
    let url = address.href;
    if (take.alone) {
      const viewOf = () => page.frames().find(f => f !== page.mainFrame() && f.url().startsWith(base));
      for (let i = 0; i < 75 && !viewOf(); i++) await page.waitForTimeout(200);
      const view = viewOf();
      if (!view) throw new Error(`${take.address} has no view to film alone.`);
      url = view.url();
      await open(url);
    }
    // What a page asks for once it has drawn itself. Anything later is waited for as it's asked for, with the clock held.
    await page.waitForTimeout(1000);
    page.on('pageerror', e => problem(`The page failed: ${e.message.split('\n')[0]}`));
    page.on('requestfailed', r => r.failure()?.errorText !== 'net::ERR_ABORTED' && problem(`Didn't load: ${r.url()}`));
    await context.clock.pauseAt(new Date(start.getTime() + 60_000));
    // From here on, the page isn't told when the studio's files change, so working on the studio doesn't reload what's being filmed.
    // Vite's own connection is the only one with a token.
    await context.routeWebSocket(
      to => to.host === new URL(base).host && to.searchParams.has('token'),
      () => {},
    );
    await holdFrames(context);
    await page.goto('about:blank');
    await open(url);
    const clock = await takeClock(context, page, half ? density / 2 : density);

    // Off camera the page runs no faster than real time, so what it loads on the way arrives.
    const run = async (ms: number) => {
      for (let t = 0; t < ms; t += OFF) {
        const began = Date.now();
        await arrived();
        // The last is drawn, ready to be filmed.
        await clock.step(OFF, t + OFF >= ms);
        await hearing?.step(page, OFF, -1);
        await page.waitForTimeout(Math.max(0, OFF - (Date.now() - began)));
      }
    };
    await run(take.preroll ?? 3000);

    let ms = 0;
    // Filming a page while its files are edited: the dev server loads it again, and the video shows it happen.
    const loaded = new Set(page.frames().map(f => f.url()));
    page.on('request', r => {
      if (r.isNavigationRequest() && loaded.has(r.url())) problem(`The page loaded again ${(ms / 1000).toFixed(1)}s in. Was the studio edited while it was filmed? Film it again with --refilm.`);
    });

    let at: Point = { x: viewport.width * 0.62, y: viewport.height * 0.74 };
    let down: 0 | 1 = 0;
    let shown = true;
    let mark: string | undefined;
    let count = 0;
    const video = async () => {
      await arrived();
      await frame(clock.shoot, ms, track);
      track.pointer.push([Math.round(at.x * 10) / 10, Math.round(at.y * 10) / 10, shown ? down : -1]);
      const step = frameMs(count++, fps);
      await clock.step(step);
      await hearing?.step(page, step, ms);
      ms += step;
    };
    /** Spreads something over frames; `each` is given how far along it is. */
    const over = async (length: number, each?: (p: number) => Promise<unknown>) => {
      const n = Math.max(1, Math.round((length * fps) / 1000));
      for (let i = 1; i <= n; i++) {
        await each?.(i / n);
        await video();
      }
    };
    const boxOf = async (t: Target): Promise<Box> => {
      if (!isLocator(t)) return { ...t, width: 0, height: 0 };
      const box = await t.first().boundingBox({ timeout: 8000 });
      if (!box) throw new Error(`Nothing on screen for ${t}`);
      return box;
    };
    const nameOf = async (t: Target) =>
      isLocator(t) ? t.first().evaluate(e => (e.getAttribute('aria-label') || (e as HTMLElement).innerText || e.getAttribute('placeholder') || e.tagName).trim().split('\n')[0].slice(0, 44)) : `${Math.round(t.x)}, ${Math.round(t.y)}`;
    const note = (step: Omit<Step, 'end' | 't'>, t = ms) => {
      const made: Step = { ...step, t, end: ms, ...(mark ? { mark } : {}) };
      mark = undefined;
      track.steps.push(made);
      return made;
    };
    const aim = (b: Box): Point => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
    const go = async (to: Point, length = travel(at, to)) => {
      const from = at;
      await over(length, async p => {
        at = along(from, to, p);
        await page.mouse.move(at.x, at.y);
      });
    };
    const press = async (box: Box, label: string) => {
      const step = note({ kind: 'click', label: `Click ${label}`, box });
      down = 1;
      await page.mouse.down();
      await over(80);
      down = 0;
      await page.mouse.up();
      step.end = ms;
    };

    const kit: Kit = {
      page,
      mark(label) {
        mark = label;
        track.marks.push({ t: ms, label });
      },
      hold: length => over(length),
      async move(to, length) {
        await go(aim(await boxOf(to)), length);
      },
      async click(on, length) {
        const label = await nameOf(on);
        await go(aim(await boxOf(on)), length);
        await over(90);
        await press(await boxOf(on), label);
      },
      async type(into, text) {
        const label = await nameOf(into);
        await go(aim(await boxOf(into)));
        await press(await boxOf(into), label);
        const step = note({ kind: 'type', label: `Type “${text}”`, box: await boxOf(into) });
        for (const [i, letter] of [...text].entries()) {
          await page.keyboard.type(letter);
          await over(letter === ' ' ? 95 : 55 + ((i * 37) % 5) * 11);
        }
        step.end = ms;
      },
      async scroll(by, length) {
        const { dx = 0, dy = 0 } = typeof by === 'number' ? { dy: by } : by;
        const step = note({ kind: 'scroll', label: `Scroll ${Math.round(dx || dy)}px` });
        let [x, y] = [0, 0];
        await page.mouse.move(at.x, at.y);
        await over(length ?? Math.min(2400, Math.max(600, Math.hypot(dx, dy) * 1.2)), async p => {
          const [nx, ny] = [Math.round(dx * ease(p)), Math.round(dy * ease(p))];
          if (nx !== x || ny !== y) await page.mouse.wheel(nx - x, ny - y);
          [x, y] = [nx, ny];
        });
        step.end = ms;
      },
      async pinch(by, length = 1200) {
        const step = note({ kind: 'pinch', label: by > 0 ? 'Zoom in' : 'Zoom out' });
        let sent = 0;
        await page.keyboard.down('Control');
        await over(length, async p => {
          const next = -by * 100 * ease(p);
          await page.mouse.wheel(0, next - sent);
          sent = next;
        });
        await page.keyboard.up('Control');
        step.end = ms;
      },
      pointer(show) {
        shown = show;
      },
      async drag(from, to, length) {
        const box = await boxOf(from);
        const label = await nameOf(from);
        await go(aim(box));
        const step = note({ kind: 'drag', label: `Drag ${label}`, box });
        down = 1;
        await page.mouse.down();
        await go(aim(await boxOf(to)), length);
        down = 0;
        await page.mouse.up();
        step.end = ms;
      },
      async until(shows) {
        for (let i = 0; i < fps * 12; i++) {
          if (await shows.first().isVisible()) return;
          await video();
          await page.waitForTimeout(15);
        }
        throw new Error(`Never showed: ${shows}`);
      },
      async skip(length) {
        await run(length);
        note({ kind: 'cut', label: 'Cut' });
      },
      async look(target, zoom) {
        note({ kind: 'look', label: `Look at ${await nameOf(target)}`, box: await boxOf(target), zoom });
      },
      wide() {
        note({ kind: 'wide', label: 'Pull back' });
      },
    };
    await page.mouse.move(at.x, at.y);
    await take.play(kit).catch(async (error: Error) => {
      // Usually enough to fix it without running it again to look.
      const picture = await page.screenshot({ timeout: 8000 }).catch(() => undefined);
      const about = [`${(ms / 1000).toFixed(1)}s in${track.marks.length ? `, after “${track.marks.at(-1)!.label}”` : ''}.`, ...track.problems, ...(picture && failed ? [`The page then: ${failed(picture)}`] : [])];
      throw new Error([error.message, ...about].join('\n  '));
    });
    if (hearing) {
      const { samples, peak } = await hearing.finish(page, ms / 1000);
      if (!peak) problem('The page played nothing while it was filmed. Is its sound turned on?');
      await heard!(samples);
      track.sound = true;
    }
    return track;
  } finally {
    await browser.close();
  }
}
