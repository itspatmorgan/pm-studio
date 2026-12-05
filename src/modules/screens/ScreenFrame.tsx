import { useEffect, useRef, useState } from 'react';
import { cn, installStillness, type Stillness } from '#studio/runtime';
import { screenAddress, type Screen } from './screen.ts';
import { frameSource } from './load';

// A still screen holds once its page has settled: nothing in it or its previews says it is busy (a canvas waiting to
// open, a preview not yet ready), and no new frames, requests or animation frames for two checks in a row. Holding earlier would
// freeze it mid-load, on a spinner or an empty canvas.
// No page holds sooner than this after it loads: an app can pause between steps (a lazy route, a canvas admitting
// its previews one at a time) with nothing on the wire and nothing marked busy yet.
const MIN_SETTLE_MS = 6000;
const CHECK_MS = 1000;
const QUIET_CHECKS = 2;
const MAX_WAIT_MS = 20000;

// One stillness per window: the screen's page and every same-origin frame inside it (its previews).
const stillness = new WeakMap<Window, Stillness>();
function eachWindow(win: Window, visit: (win: Window & typeof globalThis) => void) {
  try {
    visit(win as Window & typeof globalThis);
    for (let i = 0; i < win.frames.length; i++) eachWindow(win.frames[i], visit);
  } catch {
    // A frame from another origin, or one that went away: nothing to hold.
  }
}
const stillOf = (win: Window & typeof globalThis) => {
  let still = stillness.get(win);
  if (!still) stillness.set(win, (still = installStillness(win)));
  return still;
};
// Animations that start after the hold, such as a code editor's blinking cursor, wait too.
const PAUSE_CSS = '*, *::before, *::after { animation-play-state: paused !important; }';
const hold = (win: Window) =>
  eachWindow(win, w => {
    // Finish what is on its way somewhere (a canvas fading in), so the picture isn't caught halfway; loops pause.
    for (const animation of w.document.getAnimations())
      if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
    stillOf(w).hold();
    const style = w.document.createElement('style');
    style.dataset.screenStill = '';
    style.textContent = PAUSE_CSS;
    w.document.head.append(style);
  });
const BUSY =
  '[aria-busy="true"], [data-preview-state]:not([data-preview-state="ready"]):not([data-preview-state="error"])';
// Animation frames each window has asked for since it was first checked: a canvas still drawing asks for more.
const frameRequests = new WeakMap<Window, { count: number }>();
function framesAsked(win: Window & typeof globalThis) {
  let asked = frameRequests.get(win);
  if (!asked) {
    const counter = { count: 0 };
    const request = win.requestAnimationFrame.bind(win);
    win.requestAnimationFrame = callback => (counter.count++, request(callback));
    frameRequests.set(win, (asked = counter));
  }
  return asked.count;
}
// How much the page has done (its frames, the requests and animation frames each has made), or -1 while any of it
// says it is busy.
function progress(win: Window) {
  let count = 0;
  let busy = false;
  eachWindow(win, w => {
    count += 1 + w.performance.getEntriesByType('resource').length + framesAsked(w);
    busy ||= w.document.querySelector(BUSY) !== null;
  });
  return busy ? -1 : count;
}
// Calls `done` once the page has settled. Returns a cancel.
function whenSettled(win: Window, done: () => void) {
  let last = -1;
  let quiet = 0;
  const started = Date.now();
  const timer = window.setInterval(() => {
    const now = progress(win);
    quiet = now >= 0 && now === last ? quiet + 1 : 0;
    last = now;
    const waited = Date.now() - started;
    if ((waited >= MIN_SETTLE_MS && quiet >= QUIET_CHECKS) || waited > MAX_WAIT_MS) {
      window.clearInterval(timer);
      done();
    }
  }, CHECK_MS);
  return () => window.clearInterval(timer);
}
const release = (win: Window) =>
  eachWindow(win, w => {
    for (const style of w.document.querySelectorAll('style[data-screen-still]')) style.remove();
    stillness.get(w)?.release();
  });

// Whether CSS zoom on a frame lays its page out at the screen's width. Chromium's does. Safari's doesn't: it lays the
// page out at the shrunken width and shrinks it again, so a desktop screen draws as a small phone layout in a corner.
// Learned from the first screen that loads (a probe on a blank frame reads right in Safari but draws wrong), and kept
// for the session; until then a screen stays hidden.
let zoomLaysOut: boolean | undefined;

// A studio page laid out at the screen's width and scaled to `width`, cropped at `height`. Inert unless `interactive`.
// A `still` screen holds its page once it settles, as a still view does, so a canvas of screens costs little while
// you pan; the canvas passes still for all but the selected item.
export function ScreenFrame({
  screen,
  width,
  height,
  interactive = false,
  still = false,
  title,
}: {
  screen: Screen;
  width: number;
  height: number;
  interactive?: boolean;
  still?: boolean;
  title: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [zoom, setZoom] = useState(zoomLaysOut !== false);
  // Shown once its page has loaded and is laid out at the screen's width.
  const [shown, setShown] = useState(false);
  // A published studio doesn't have a local-only state, so it says so instead of showing a page without it.
  const published = Boolean(screen.local) && !import.meta.env.DEV;
  const src = published ? null : frameSource(screenAddress(screen));
  useEffect(() => {
    const win = frame.current?.contentWindow;
    if (!loaded || !win) return undefined;
    if (!still || interactive) {
      release(win);
      return undefined;
    }
    return whenSettled(win, () => hold(win));
  }, [loaded, still, interactive]);
  if (!src)
    return (
      <div style={{ width, height }} className='flex flex-col items-center justify-center gap-1 bg-muted/40 p-4'>
        {published && <p className='text-sm text-muted-foreground'>Only in a local studio</p>}
        <p className='max-w-full truncate font-mono text-xs text-muted-foreground'>
          {screen.address}
          {screen.scene && ` · ${screen.scene}`}
        </p>
      </div>
    );
  const scale = width / screen.width;
  // Zoom where it lays the page out right, else a transform: a transformed frame draws a dialog's backdrop blur as
  // mirrored tiles in Chromium, so only browsers whose zoom doesn't work pay that.
  const scaled = zoom ? { zoom: scale } : { transform: `scale(${scale})`, transformOrigin: '0 0' };
  return (
    <div
      aria-hidden={!interactive || undefined}
      inert={!interactive || undefined}
      className='relative overflow-hidden bg-background'
      style={{ width, height }}
    >
      <iframe
        ref={frame}
        title={title}
        src={src}
        loading='lazy'
        onLoad={() => {
          setLoaded(n => n + 1);
          let laidOut = true;
          try {
            const inner = frame.current?.contentWindow?.innerWidth ?? screen.width;
            laidOut = Math.abs(inner - screen.width) <= 2;
          } catch {
            // A frame from another origin can't be measured; trust what's set.
          }
          if (zoom) zoomLaysOut = laidOut;
          if (zoom && !laidOut) setZoom(false);
          setShown(true);
        }}
        // Hidden until its page has loaded, so a blank frame never flashes white over a dark studio.
        className={cn(
          'absolute left-0 top-0 border-0 transition-opacity duration-150 ease-out motion-reduce:transition-none',
          shown ? 'opacity-100' : 'opacity-0',
        )}
        style={{ width: screen.width, height: height / scale, ...scaled }}
      />
      {/* A white page on a white canvas needs an edge of its own. */}
      {!interactive && <div className='pointer-events-none absolute inset-0 ring-1 ring-inset ring-foreground/10' />}
    </div>
  );
}
