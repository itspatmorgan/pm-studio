import type { Draw } from './drawing';

// One set of lines from edge to edge. They start ruled, as a page is, and loosen into a ribbon that turns over itself, the thread Design
// Studio's page ends on. Every line is whole, so there's nothing to join: what's ordered on the left is what moves on the right.

/** How the ribbon is set. Left alone, it's v18's. */
export interface Ribbon {
  lines: number;
  /** The pen's width in pixels, and how strong its ink is, from 0 to 1. */
  weight: number;
  ink: number;
  /** How wide the ribbon opens and how much it turns over, against v18's. */
  open: number;
  turn: number;
  /** Where the ruled lines are at their loosest, from 0 at the left to 1. */
  loose: number;
}
export const RIBBON: Ribbon = { lines: 54, weight: 1.1, ink: 0.6, open: 1, turn: 1, loose: 0.68 };
/** From 0 to 1 between two places, with no corner at either end. */
const ease = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * t * (t * (6 * t - 15) + 10);
};

/** Where a line is, in heights from the top. `k` is which line, from 0 to 1. */
const ribbon = (u: number, k: number, { open, turn: turns }: Ribbon) => {
  const along = u - 0.3;
  // Up again by the end, so it leaves to the upper right.
  const middle = 0.52 + 0.11 * Math.sin(along * 7.4 + 2.6) - 0.3 * Math.max(0, along - 0.2) ** 1.5;
  // The lines are spaced around a turn, so as it goes over, they gather at its edge and fold back. They never meet in one point.
  const turn = (along * 6.6 + 0.55 * Math.sin(along * 5)) * turns;
  const wide = (0.33 - 0.1 * Math.sin(along * 5.2)) * open;
  return middle - wide * Math.cos(Math.PI * 0.86 * k + 0.22 + turn * (0.62 + 0.38 * k));
};

/** Every line, one under the other, with whatever pen the drawing has set. */
export function ribbonLines(ctx: CanvasRenderingContext2D, w: number, h: number, set = RIBBON) {
  for (let i = 0; i < set.lines; i++) {
    const k = i / (set.lines - 1);
    const ruled = (i + 0.5) / set.lines;
    ctx.beginPath();
    for (let x = -4; x <= w + 4; x += 3) {
      const u = x / w;
      const loose = ease(set.loose - 0.48, set.loose, u);
      ctx.lineTo(x, h * (ruled * (1 - loose) + ribbon(u, k, set) * loose));
    }
    ctx.stroke();
  }
}

export const ribbonSet = (set: Ribbon): Draw => (ctx, w, h) => {
  ctx.lineWidth = set.weight;
  ctx.globalAlpha = set.ink;
  ribbonLines(ctx, w, h, set);
  ctx.globalAlpha = 1;
};

export const ruledToRibbon = ribbonSet(RIBBON);
