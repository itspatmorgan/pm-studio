// The opening has the page to itself. Work that's only ahead of time (other lights' pictures, other rooms' echoes, the
// 3D tiles) waits here until the camera has stopped and the controls are in: done while the page merely looks quiet, it
// landed in the middle of a brush stroke.

let playing = false;
const waiting = new Set<() => void>();

// Safari has no requestIdleCallback.
const soon: (then: () => void) => void = globalThis.requestIdleCallback ?? (then => setTimeout(then, 1200));

/** The opening starts, or ends, and what waited for it goes ahead, one thing at a time. */
export function setOpening(on: boolean) {
  playing = on;
  if (on) return;
  const next = () => {
    const [first] = waiting;
    if (!first || playing) return;
    waiting.delete(first);
    first();
    soon(next);
  };
  soon(next);
}

/** Runs `then` in a quiet moment, never during the opening. Returns what calls it off. */
export function whenQuiet(then: () => void): () => void {
  let live = true;
  const run = () => {
    if (live) then();
  };
  if (playing) waiting.add(run);
  else soon(run);
  return () => {
    live = false;
    waiting.delete(run);
  };
}

/**
 * Waits until the page is ready to move: every picture in the window is here, nothing on the page has changed for a
 * moment, and frames come one on the heels of the last. The first time a browser draws something it can stop for most of
 * a second to get ready, and that should happen in the dark, not under the brush.
 */
export async function untilSettled(quiet = 200, most = 2500) {
  const nextFrame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
  const isHere = (img: HTMLImageElement) => {
    if (img.complete) return true;
    const { left, right, width } = img.getBoundingClientRect();
    return !width || right <= 0 || left >= window.innerWidth;
  };
  let hasChanged = false;
  const changes = new MutationObserver(() => {
    hasChanged = true;
  });
  changes.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'style', 'class'] });
  const start = await nextFrame();
  let last = start;
  let since = start;
  while (last - since < quiet && last - start < most) {
    const now = await nextFrame();
    if (now - last > 40 || hasChanged || ![...document.images].every(isHere)) since = now;
    hasChanged = false;
    last = now;
  }
  changes.disconnect();
}
