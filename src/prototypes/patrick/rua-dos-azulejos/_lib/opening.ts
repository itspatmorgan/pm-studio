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
 * Waits until the page keeps time: a few frames in a row, each on the heels of the last. The first time a browser draws
 * something new it can stop for most of a second to get ready, and that should happen in the dark, not under the brush.
 */
export async function untilSteady(frames = 6, most = 1500) {
  const nextFrame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
  const start = await nextFrame();
  let last = start;
  for (let steady = 0; steady < frames && last - start < most; ) {
    const now = await nextFrame();
    steady = now - last < 40 ? steady + 1 : 0;
    last = now;
  }
}
