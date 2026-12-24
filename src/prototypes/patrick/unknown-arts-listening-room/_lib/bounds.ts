// The room is a photograph, and it stops. These keep the whole of what you see inside it, whichever way you look, so
// that you never see where it stops. Looking to one side, the corners of the view reach further than its middle does,
// so it is the corners that are asked.

/** Kept clear all round, as a share of the photograph: water and rain bend what is behind them by a little less. */
const CLEAR = 0.008;
/** How much nearer you may lean to look at the far edges of the room: this much of the view is left. */
const LEAN = 0.92;

/** Half the photograph, at a distance of one. */
type Half = { x: number; y: number };

function inside({ x, y }: Half, wide: number, yaw: number, pitch: number, zoom: number) {
  const across = x * (1 - 2 * CLEAR);
  const up = y * (1 - 2 * CLEAR);
  for (const h of [-0.5, 0.5])
    for (const v of [-0.5, 0.5]) {
      // The same turn as the shader's.
      const dx = h * wide * zoom;
      const dy = v * zoom * Math.cos(pitch) + Math.sin(pitch);
      const dz = Math.cos(pitch) - v * zoom * Math.sin(pitch);
      const z = dz * Math.cos(yaw) - dx * Math.sin(yaw);
      if (z <= 0 || Math.abs(dx * Math.cos(yaw) + dz * Math.sin(yaw)) > across * z || Math.abs(dy) > up * z) return false;
    }
  return true;
}

/** The most of something that still passes, between none and `most`. */
function furthest(most: number, passes: (x: number) => boolean) {
  if (passes(most)) return most;
  let low = 0;
  let high = most;
  for (let i = 0; i < 14; i++) {
    const middle = (low + high) / 2;
    if (passes(middle)) low = middle;
    else high = middle;
  }
  return low;
}

/** How far you can turn to either side and up or down, seeing this much. */
export const reachOf = (photo: Half, wide: number, zoom: number) => ({
  yaw: furthest(0.8, yaw => inside(photo, wide, yaw, 0, zoom * LEAN)),
  pitch: furthest(0.6, pitch => inside(photo, wide, 0, pitch, zoom * LEAN)),
});
/** How much you can see at once looking this way: what was asked for, or a little less near the edges. */
export const widestAt = (photo: Half, wide: number, yaw: number, pitch: number, zoom: number) => furthest(zoom, z => inside(photo, wide, yaw, pitch, z));
