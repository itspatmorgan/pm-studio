import { lay, loose, type Feather, type Kind } from '@/systems/uads/components/wings';
import type { Draw } from './drawing';

// Ovid's Daedalus lays feathers in order, the smallest first. One row along the foot of the strip, each longer than the last and leaning
// further into the wind, so by the right side the row is a wing opening. The small ones are where both sites put the profile photo.

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const KINDS: Kind[] = ['barbs', 'half', 'blank', 'barbs', 'stock', 'half', 'barbs', 'blank'];

/** How wide the vane is along the shaft. UADS's feathers are drawn small; this one has no corner in it when it's drawn this large. */
const vane = (t: number) => {
  const root = Math.min(1, Math.max(0, (t - 0.08) / 0.42));
  return (root * (2 - root)) ** 0.7 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.6) / 0.4) ** 2.4));
};
function draw(f: Feather, long: number) {
  const [lead, trail] = [-0.36, 0.64].map(s => s * f.width * long);
  // Closer together toward the tip, where the outline turns.
  const at = (i: number) => 0.08 + 0.92 * Math.sin((i / 80) * (Math.PI / 2));
  f.line = new Path2D();
  f.line.moveTo(0.08 * long, 0);
  for (let i = 0; i <= 80; i++) f.line.lineTo(at(i) * long, vane(at(i)) * lead);
  for (let i = 80; i >= 0; i--) f.line.lineTo(at(i) * long, vane(at(i)) * trail);
  f.line.closePath();
  f.barbs = new Path2D();
  f.barbs.moveTo(0, 0);
  f.barbs.lineTo(long * 0.985, 0);
  if (f.kind === 'blank' || f.kind === 'stock') return;
  const gap = Math.max(3, Math.min(6, long / 40));
  for (let x = 0.1 * long; x < long * 0.95; x += gap)
    for (const side of f.kind === 'half' ? [trail] : [lead, trail]) {
      const t = Math.min(0.995, (x + Math.abs(side) * 0.75) / long);
      f.barbs.moveTo(x, 0);
      f.barbs.lineTo(t * long, vane(t) * side);
    }
}

export const inOrder: Draw = (ctx, w, h, sheet) => {
  const colors = { bg: sheet.bg, ink: sheet.line, stock: sheet.stock };
  const n = 46;
  // Longest first, so each stands in front of the next.
  for (let i = n - 1; i >= 0; i--) {
    const t = i / (n - 1);
    const f = loose(1, mix(0.2, 0.15, t), KINDS[i % KINDS.length]);
    const long = h * mix(0.14, 1.5, t ** 1.3);
    draw(f, long);
    ctx.save();
    ctx.translate(w * mix(0.015, 0.93, t ** 1.12), h * mix(0.93, 1.02, t));
    ctx.rotate(mix(-Math.PI / 2, -0.7, t ** 1.5));
    lay(ctx, f, colors, sheet.dark);
    ctx.restore();
  }
};
