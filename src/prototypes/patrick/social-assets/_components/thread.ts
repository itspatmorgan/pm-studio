import type { Draw } from './drawing';

// The thread Design Studio's page ends on, let out across the whole strip: many fine lines between two curves, folding over themselves.
// Drawn here rather than taken from UADS's `Close`, which moves and stands on a footer.

const wave = (u: number, turns: number, phase: number) => Math.sin(2 * Math.PI * turns * u + phase);
const ribbons = [
  { lines: 60, a: (u: number) => 0.5 + 0.38 * wave(u, 0.9, 0.9), b: (u: number) => 0.48 + 0.42 * wave(u, 1.4, 2.9) },
  { lines: 40, a: (u: number) => 0.45 + 0.34 * wave(u, 1.2, 4.3), b: (u: number) => 0.6 + 0.34 * wave(u, 0.8, 3.4) },
];

export const thread: Draw = (ctx, w, h) => {
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.5;
  for (const { lines, a, b } of ribbons)
    for (let i = 0; i < lines; i++) {
      const k = i / (lines - 1);
      ctx.beginPath();
      for (let x = -4; x <= w + 4; x += 4) {
        const u = x / w;
        ctx.lineTo(x, h * (1 - (a(u) * (1 - k) + b(u) * k)));
      }
      ctx.stroke();
    }
  ctx.globalAlpha = 1;
};
