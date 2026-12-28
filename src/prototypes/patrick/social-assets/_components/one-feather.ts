import { drawFill, random, type Fill } from '@/systems/uads/components/dividing-field';
import { vane, type Point } from '@/systems/uads/components/first-feather/vane';
import type { Draw } from './drawing';

// The feather Home opens with, seen close: each barb still hatched as the cell of a plan it was. It runs off the picture, so it
// reads as a thing much larger than the frame.

const FILLS: Fill[] = ['up', 'blank', 'across', 'down', 'solid', 'upright', 'blank', 'down', 'across', 'blank', 'up'];

/** `from`, `bend` and `to` are the shaft's curve, and `wide` half the vane, as shares of the picture's width and height. */
export const oneFeather = ({ from, bend, to, wide, barbs = 30 }: { from: Point; bend: Point; to: Point; wide: number; barbs?: number }): Draw => (ctx, w, h, sheet) => {
  const rand = random(23);
  const at = ([x, y]: Point): Point => [x * w, y * h];
  const { shaft, barbs: all } = vane(at(from), at(bend), at(to), wide * h, barbs);
  ctx.lineWidth = 1.5;
  all.forEach((barb, i) => {
    ctx.save();
    ctx.translate(...barb.at);
    ctx.rotate(barb.angle);
    const p = barb.points;
    const edge = new Path2D();
    const by = (a: Point, m: Point, b: Point) => edge.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, ...b);
    edge.moveTo(...p[0]);
    by(p[0], p[1], p[2]);
    edge.lineTo(...p[4]);
    by(p[4], p[5], p[6]);
    edge.closePath();
    ctx.fillStyle = sheet.bg;
    ctx.fill(edge);
    ctx.fillStyle = sheet.line;
    const [xs, ys] = [p.map(q => q[0]), p.map(q => q[1])];
    const [x0, y0] = [Math.min(...xs) - 2, Math.min(...ys) - 2];
    ctx.save();
    ctx.clip(edge);
    drawFill(ctx, FILLS[(i * 7 + Math.floor(rand() * 3)) % FILLS.length], 5 + Math.floor(rand() * 3) * 1.5, x0, y0, Math.max(...xs) - x0 + 2, Math.max(...ys) - y0 + 2, sheet.stock);
    ctx.restore();
    ctx.stroke(edge);
    ctx.restore();
  });
  const [left, right]: Point[][] = [[], []];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const [a, b] = [shaft(Math.max(0, u - 0.01)), shaft(Math.min(1, u + 0.01))];
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const half = wide * h * 0.045 * (1 - u * 0.85);
    const [nx, ny] = [(-(b[1] - a[1]) / far) * half, ((b[0] - a[0]) / far) * half];
    const [x, y] = shaft(u);
    left.push([x + nx, y + ny]);
    right.unshift([x - nx, y - ny]);
  }
  ctx.beginPath();
  [...left, ...right].forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q)));
  ctx.closePath();
  ctx.fillStyle = sheet.stock;
  ctx.fill();
  ctx.stroke();
};
