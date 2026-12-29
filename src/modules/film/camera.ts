// Where the camera looks. Planning shots from what was pressed, and following them with a spring that never overshoots, are
// adapted from scriptcam (THIRD_PARTY.md). Frames of any shape, and looks a take asks for, are ours.
import type { Box, Size, Step, Track } from './lib/take.ts';

export type View = { x: number; y: number; zoom: number };
export type Key = { t: number; view: View; wide: boolean };

const MAX = 1.8;
const MIN = 1.2;
const MARGIN = 140;
const LEAD = 700;
const HOLD = 900;
const SHARE = 1600;
const PAN = 2200;
const SHORTEST = 1200;

/** What's in the frame at a zoom of 1: the largest part of the page in the output's shape. */
export const whole = (viewport: Size, out: Size): Size => {
  const scale = Math.max(out.width / viewport.width, out.height / viewport.height);
  return { width: out.width / scale, height: out.height / scale };
};

const union = (a: Box, b: Box): Box => {
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
};
const zoomFor = (box: Box, frame: Size) => {
  const fit = Math.min(MAX, frame.width / (box.width + 2 * MARGIN), frame.height / (box.height + 2 * MARGIN));
  return fit < MIN ? 1 : fit;
};
const middle = (box: Box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

/** Keeps the frame on the page. */
export function clamp(v: View, viewport: Size, frame: Size): View {
  const zoom = Math.max(1, v.zoom);
  const [w, h] = [frame.width / (2 * zoom), frame.height / (2 * zoom)];
  return { zoom, x: Math.min(viewport.width - w, Math.max(w, v.x)), y: Math.min(viewport.height - h, Math.max(h, v.y)) };
}

export function plan({ steps, viewport, camera }: Pick<Track, 'steps' | 'viewport' | 'camera'>, out: Size): Key[] {
  const frame = whole(viewport, out);
  const center = { x: viewport.width / 2, y: viewport.height / 2, zoom: 1 };
  const keys: Key[] = [{ t: 0, view: center, wide: true }];
  const asked = steps.filter(s => s.kind === 'look' || s.kind === 'wide');
  if (asked.length)
    for (const s of asked)
      keys.push(s.kind === 'look' && s.box ? { t: s.t, view: { ...middle(s.box), zoom: s.zoom ?? zoomFor(s.box, frame) }, wide: false } : { t: s.t, view: center, wide: true });
  else if (camera === 'auto') keys.push(...shots(steps, frame, center));

  // Looking somewhere before anything is filmed is where the camera starts, not somewhere it travels to.
  while (keys[1]?.t === 0) keys.shift();

  // A narrow frame can't hold the whole page, so when it's wide it stays over what comes next, or what came last.
  const narrow = frame.width < viewport.width - 1;
  return keys.map((k, i) => {
    const near = keys.slice(i + 1).find(o => !o.wide) ?? keys.slice(0, i).reverse().find(o => !o.wide);
    const pressed = steps.find(s => s.t >= k.t && s.box) ?? steps.findLast(s => s.box);
    const x = narrow && k.wide ? (near?.view.x ?? (pressed?.box ? middle(pressed.box).x : k.view.x)) : k.view.x;
    return { ...k, view: clamp({ ...k.view, x }, viewport, frame) };
  });
}

function shots(steps: Step[], frame: Size, center: View): Key[] {
  const found: { start: number; end: number; box: Box }[] = [];
  const cuts: number[] = [];
  let open = false;
  for (const s of steps) {
    if (s.kind === 'scroll' || s.kind === 'pinch' || s.kind === 'cut') {
      cuts.push(s.t);
      open = false;
      continue;
    }
    if (!s.box) continue;
    const last = found.at(-1);
    if (open && last && s.t - last.end <= SHARE && zoomFor(union(last.box, s.box), frame) > 1) {
      last.box = union(last.box, s.box);
      last.end = s.end;
    } else found.push({ start: s.t, end: s.end, box: s.box });
    open = true;
  }
  const keys: Key[] = [];
  const close = found.filter(s => zoomFor(s.box, frame) > 1);
  close.forEach((shot, i) => {
    const start = Math.max(0, keys.at(-1)?.t ?? 0, shot.start - LEAD);
    const next = close[i + 1];
    const moves = cuts.find(c => c >= shot.end);
    const pans = next && next.start - shot.end <= PAN && !(moves !== undefined && moves <= next.start);
    const out = Math.max(shot.end, Math.min(shot.end + HOLD, (moves ?? Infinity) - 150));
    // One too short to read would be a twitch.
    if (!pans && out - start < SHORTEST) {
      if (keys.at(-1)?.wide === false) keys.push({ t: start, view: center, wide: true });
      return;
    }
    keys.push({ t: start, view: { ...middle(shot.box), zoom: zoomFor(shot.box, frame) }, wide: false });
    if (!pans) keys.push({ t: out, view: center, wide: true });
  });
  return keys;
}

/** One view a frame. `pace` is how quickly the camera gets there. */
export function follow(keys: Key[], viewport: Size, out: Size, times: number[], pace = 6): View[] {
  const frame = whole(viewport, out);
  const at = { ...keys[0].view, zoom: Math.log(keys[0].view.zoom) };
  const speed = { x: 0, y: 0, zoom: 0 };
  return times.map((t, i) => {
    const { view } = keys.findLast(k => k.t <= t) ?? keys[0];
    const dt = i ? (t - times[i - 1]) / 1000 : 0;
    const fall = Math.exp(-pace * dt);
    for (const key of ['x', 'y', 'zoom'] as const) {
      const goal = key === 'zoom' ? Math.log(view.zoom) : view[key];
      const off = at[key] - goal;
      const pull = speed[key] + pace * off;
      at[key] = goal + (off + pull * dt) * fall;
      speed[key] = (speed[key] - pace * pull * dt) * fall;
    }
    return clamp({ x: at.x, y: at.y, zoom: Math.exp(at.zoom) }, viewport, frame);
  });
}
