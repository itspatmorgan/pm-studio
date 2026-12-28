import { drawCell, drawFill, GAP, parts, plan, random, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import { drawn, lay, loose, make, pose, type Kind } from '@/systems/uads/components/wings';
import type { Draw } from './drawing';

// Plan to wings, with the first round's open pair turned clockwise so it flies to the upper right. The plan's cells come loose and turn
// into feathers, more of them the nearer they are to the wings, and they fill the space behind until the last ones tuck in under it.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
type Point = [number, number];

/** How wide a feather's vane is along its shaft, as UADS's feathers have it. */
const vane = (t: number) => (t < 0.08 ? 0 : clamp((t - 0.08) / 0.3) ** 0.6 * Math.sqrt(Math.max(0, 1 - clamp((t - 0.7) / 0.3) ** 2.4)));
const SIDE = 24;
/** A cell's outline and a feather's, as the same points in the same order, each about its middle. */
const cellPoints = (w: number, h: number): Point[] => [1, -1].flatMap(s => Array.from({ length: SIDE + 1 }, (_, i): Point => [mix(-w / 2, w / 2, i / SIDE) * s, (-h / 2) * s]));
const featherPoints = (len: number, wide: number): Point[] => [1, -1].flatMap(s =>
  Array.from({ length: SIDE + 1 }, (_, i): Point => {
    const t = s > 0 ? i / SIDE : 1 - i / SIDE;
    return [(mix(0.06, 1, t) - 0.5) * len, vane(mix(0.08, 1, t)) * wide * (s > 0 ? -0.36 : 0.64)];
  }));

/** What each arrives as, dealt out in turn so no kind gathers in one spot. Sand stays sand. */
const KINDS: Kind[] = ['barbs', 'half', 'blank', 'half', 'barbs', 'stock'];

/** Whole feathers behind the wings, beyond those the plan gives. */
const EXTRA = 15;

export const openWings = (seed = 31): Draw => (ctx, w, h, sheet) => {
  const colors = { bg: sheet.bg, ink: sheet.line, stock: sheet.stock };
  const rand = random(9);
  const edge = w * 0.42;
  const box: Rect = { x: -30, y: -26, w: edge + 30, h: h + 52 };
  const tree = plan(box.w / box.h, 84, seed);
  const cells: { node: Node; r: Rect }[] = [];
  const walk = (node: Node, r: Rect) => {
    if (!node.kids) return void cells.push({ node, r });
    node.grown = 1;
    const [a, b] = parts(node, r);
    walk(node.kids[0], a);
    walk(node.kids[1], b);
  };
  walk(tree, box);

  // The further right a cell is, the likelier it has gone.
  const middle = (c: { r: Rect }) => c.r.x + c.r.w / 2;
  const goes = cells.map(c => rand() < smooth(clamp((middle(c) / w - 0.2) / 0.17)));
  ctx.lineWidth = 1.25;
  cells.forEach((c, i) => {
    if (!goes[i]) return drawCell(ctx, c.node, c.r, sheet.bg, sheet.dark, sheet.stock);
    ctx.globalAlpha = 0.28;
    ctx.strokeRect(c.r.x + GAP / 2, c.r.y + GAP / 2, c.r.w - GAP, c.r.h - GAP);
    ctx.globalAlpha = 1;
  });

  // The wings: the whole pair, open, turned toward the upper right.
  const size = h * 0.55;
  const heading = 0.72;
  const [cx, cy] = [w - h * 0.66, h * 0.54];
  /** How far a place is behind the wings, in wing lengths, and how far out along them. */
  const behind = (x: number, y: number): Point => {
    const [dx, dy] = [(x - cx) / size, (y - cy) / size];
    return [dx * Math.cos(heading) + dy * Math.sin(heading), -dx * Math.sin(heading) + dy * Math.cos(heading)];
  };
  const clear = (x: number, y: number) => {
    const [out, back] = behind(x, y);
    return Math.abs(out) > 1.42 || back > 0.42 - Math.abs(out) * 0.3;
  };

  // Those on their way: the plan's own cells first, then whole feathers.
  const away = cells.filter((_, i) => goes[i]).sort((a, b) => middle(a) - middle(b));
  const n = away.length + EXTRA;
  const placed: Point[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const cell = away[i]?.r;
    const gone = smooth(clamp(t / 0.3));
    // The roomiest of a few places at about this distance along.
    let best: Point = [0, 0];
    let room = -1;
    for (let k = 0; k < 40; k++) {
      let x = mix(w * 0.31, w - h * 0.62, t ** 0.85) + (rand() - 0.5) * w * 0.1;
      let y = h * mix(0.07, 0.95, rand());
      if (cell) [x, y] = [mix(cell.x + cell.w / 2 + 8, x, gone), mix(cell.y + cell.h / 2 - 6, y, gone)];
      if (!clear(x, y)) continue;
      const near = Math.min(h * 0.6, ...placed.map(p => Math.hypot((p[0] - x) * 0.8, p[1] - y)));
      if (near > room) [best, room] = [[x, y], near];
    }
    if (room < 0) continue;
    placed.push(best);
    const [x, y] = best;
    const k = smooth(clamp((t - 0.05) / 0.38));
    const long = h * mix(0.25, 0.31, rand());
    const r = cell ?? { w: 60, h: 40 };
    const tall = r.h > r.w;
    const [cw, ch] = [Math.min(h * 0.2, Math.max(r.w, r.h) - GAP), Math.min(h * 0.17, Math.min(r.w, r.h) - GAP)];
    // They swing round to the way the wings are heading.
    const turn = mix(tall ? -Math.PI / 2 : 0, mix(-0.2, heading - Math.PI / 2, t) + (rand() - 0.5) * mix(0.9, 0.35, t), smooth(clamp(k * 1.4)));
    const node = away[i]?.node;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    if (k > 0.97 || !node) {
      const f = loose(1, 0.2, KINDS[i % KINDS.length]);
      drawn(f, long);
      // Quill first, as they'll sit in the wing.
      ctx.rotate(Math.PI);
      ctx.translate(-long / 2, 0);
      lay(ctx, f, colors, sheet.dark);
      ctx.restore();
      continue;
    }
    const from = cellPoints(cw, ch);
    // Turned about, so the quill leads.
    const to = featherPoints(long, long * 0.22).map((_, n, all): Point => all[(n + SIDE + 1) % all.length].map(v => -v) as Point);
    const shape = new Path2D();
    from.forEach((p, n) => {
      const [px, py] = [mix(p[0], to[n][0], k), mix(p[1], to[n][1], k)];
      if (n) shape.lineTo(px, py);
      else shape.moveTo(px, py);
    });
    shape.closePath();
    ctx.fillStyle = sheet.bg;
    ctx.fill(shape);
    ctx.fillStyle = sheet.line;
    ctx.save();
    ctx.clip(shape);
    drawFill(ctx, node.fill, mix(node.pitch, Math.min(5, node.pitch), k), -long / 2, -h * 0.12, long, h * 0.24, sheet.stock);
    ctx.restore();
    ctx.lineWidth = 1.25;
    ctx.stroke(shape);
    // The shaft comes with the feather.
    ctx.globalAlpha = k;
    ctx.beginPath();
    ctx.moveTo(mix(cw / 2, long / 2, k), 0);
    ctx.lineTo(mix(cw / 2, -long / 2, k), 0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(heading);
  for (const f of make(false)) {
    drawn(f, size);
    const p = pose(f, size, () => -0.12);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.scale(1, f.side);
    lay(ctx, f, colors, sheet.dark);
    ctx.restore();
  }
  ctx.restore();
};
