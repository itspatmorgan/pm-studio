import type { Point } from './lib/take.ts';

// How a hand moves the pointer, and how a finger scrolls.

export const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/** How long a hand takes to cover the distance, in ms. */
export const travel = (a: Point, b: Point) => Math.round(Math.min(950, Math.max(320, 260 + Math.hypot(b.x - a.x, b.y - a.y) * 0.75)));

/** Where the pointer is, from 0 to 1 along the way. A slight arc reads as a hand. */
export function along(a: Point, b: Point, p: number): Point {
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const e = ease(p);
  const bow = far ? (Math.sin(Math.PI * e) * Math.min(36, far * 0.07)) / far : 0;
  return { x: a.x + (b.x - a.x) * e - (b.y - a.y) * bow, y: a.y + (b.y - a.y) * e + (b.x - a.x) * bow };
}

/** Whole milliseconds for each frame that still add up to the second: 17, 17, 16 at 60 a second. */
export const frameMs = (i: number, fps: number) => Math.round(((i + 1) * 1000) / fps) - Math.round((i * 1000) / fps);
