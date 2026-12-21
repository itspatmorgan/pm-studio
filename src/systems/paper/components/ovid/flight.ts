import { drawn, lay, make, pose, type Feather } from '../wings';
import type { Ink } from '../ink';

// A pair of wings in flight, at any size, for a drawing that has someone flying in it. The wings beat on their own clock, so two pairs in
// one drawing never beat together.

export type Flyer = { feathers: Feather[]; size: number; phase: number };

export function flyer(phase = 0): Flyer {
  return { feathers: make(true), size: 0, phase };
}

/** Draws it centred on x, y with its span from tip to tip about `span` wide. `lean` tips it toward where it's going. */
export function fly(ctx: CanvasRenderingContext2D, f: Flyer, at: { x: number; y: number; span: number; t: number; lean?: number; still?: boolean; alpha?: number }, colors: Ink, dark: boolean) {
  const size = at.span / 2 / 1.27;
  if (Math.abs(size - f.size) > 0.5) {
    f.size = size;
    f.feathers.forEach(feather => drawn(feather, size));
  }
  const beat = (u: number) => (at.still ? -0.15 : -0.06 + 0.34 * Math.sin(at.t * 5.4 + f.phase - u * 1.2));
  ctx.save();
  ctx.globalAlpha = at.alpha ?? 1;
  ctx.translate(at.x, at.y + (at.still ? 0 : Math.cos(at.t * 5.4 + f.phase) * size * 0.04));
  ctx.rotate(at.lean ?? 0);
  for (const feather of f.feathers) {
    const p = pose(feather, size, beat);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.scale(1, feather.side);
    lay(ctx, feather, colors, dark);
    ctx.restore();
  }
  ctx.restore();
}

/** Where a flight has been, as the dotted line on a chart that the course draws. */
export function trail(ctx: CanvasRenderingContext2D, points: [number, number][], offset = 0) {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineWidth = 1.5;
  ctx.setLineDash([1, 7]);
  ctx.lineDashOffset = offset;
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.stroke();
  ctx.restore();
}

/** Points along a cubic curve, evenly in t. */
export function curve(a: [number, number], b: [number, number], c: [number, number], d: [number, number], n = 48): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
  });
}
