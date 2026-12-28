import { drawCell, GAP, parts, plan, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import type { Draw } from './drawing';

// A plan whose lines don't stop at its edge: they run on to the right, loosen, and rise into open country. Structure on the left, under
// the profile photo, and what it makes possible on the right.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const hill = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));

export const planToLines = (seed = 31): Draw => (ctx, w, h, sheet) => {
  const edge = w * 0.4;
  const cells: { node: Node; r: Rect }[] = [];
  const walk = (node: Node, r: Rect) => {
    if (!node.kids) return void cells.push({ node, r });
    node.grown = 1;
    const [a, b] = parts(node, r);
    walk(node.kids[0], a);
    walk(node.kids[1], b);
  };
  const box: Rect = { x: -30, y: -26, w: edge + 30, h: h + 52 };
  walk(plan(box.w / box.h, 80, seed), box);

  // The plan ends unevenly, a cell at a time.
  const ends = (y: number) => edge - w * (0.045 + 0.045 * Math.sin(y / h * 9 + 1));
  const stays = cells.filter(({ r }) => r.x + r.w <= ends(r.y + r.h / 2) + w * 0.02);

  const step = h / 44;
  ctx.lineWidth = 1.15;
  // From the back forward, each hiding what's behind it.
  for (let i = 0; i < 58; i++) {
    const base = (i + 0.5) * step;
    const near = i / 44;
    const from = Math.max(0, ...stays.filter(({ r }) => base > r.y && base < r.y + r.h).map(({ r }) => r.x + r.w - GAP / 2));
    const line = new Path2D();
    for (let x = from; x <= w + 6; x += 3) {
      const u = x / w;
      const open = smooth(clamp((u - 0.38) / 0.34));
      const lift =
        hill(u, 0.8 + 0.05 * Math.sin(i * 0.23), 0.085) * (0.62 + 0.3 * Math.sin(i * 0.5 + 1)) * hill(near, 0.72, 0.3) * 0.62 +
        hill(u, 0.62 + 0.04 * Math.sin(i * 0.31 + 2), 0.06) * hill(near, 0.95, 0.28) * 0.3 +
        hill(u, 0.97, 0.07) * hill(near, 0.85, 0.35) * 0.34 +
        0.018 * Math.sin(u * 46 + i * 0.55) + 0.012 * Math.sin(u * 87 - i * 0.8);
      const y = base - h * open * lift;
      if (x === from) line.moveTo(x, y);
      else line.lineTo(x, y);
    }
    const under = new Path2D(line);
    under.lineTo(w + 6, base + h);
    under.lineTo(from, base + h);
    under.closePath();
    ctx.fillStyle = sheet.bg;
    ctx.fill(under);
    ctx.stroke(line);
  }
  ctx.fillStyle = sheet.line;
  ctx.lineWidth = 1.25;
  for (const { node, r } of stays) drawCell(ctx, node, r, sheet.bg, sheet.dark, sheet.stock);
};
