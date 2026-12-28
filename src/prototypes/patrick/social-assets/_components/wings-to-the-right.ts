import { drawCell, drawFill, GAP, parts, plan, random, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import { drawn, lay, loose, make, pose, type Kind } from '@/systems/uads/components/wings';
import type { Draw } from './drawing';

// The whole of Ovid's line in one strip, read from left to right: a plan, its cells coming loose and turning into feathers, and the
// feathers made into a pair of wings. The plan is where both sites put the profile photo, so nothing is lost under it, and the wings
// are where nothing covers them.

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

export const wingsToTheRight = (seed = 31): Draw => (ctx, w, h, sheet) => {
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

  // Those on their way, spread along the climb to the wings and further apart the further they've come.
  const away = cells.filter((_, i) => goes[i]).sort((a, b) => middle(a) - middle(b));
  const lanes = [0.2, 0.74, 0.44, 0.9, 0.08, 0.6, 0.32];
  away.forEach(({ node, r }, i) => {
    const t = (i + 0.5) / away.length;
    const k = smooth(clamp((t - 0.06) / 0.55));
    // Each starts over the place it left, so the first to go have hardly moved.
    const gone = smooth(clamp(t / 0.3));
    const x = mix(r.x + r.w / 2 + 8, mix(w * 0.3, w * 0.93 - h * 0.94, t ** 0.9) + (rand() - 0.5) * w * 0.02, gone);
    const narrow = mix(1, 0.62, t);
    const y = mix(r.y + r.h / 2 - 6, h * (0.5 + (lanes[i % lanes.length] - 0.5) * narrow - 0.03 * t) + (rand() - 0.5) * h * 0.06, gone);
    const tall = r.h > r.w;
    const [cw, ch] = [Math.min(h * 0.2, Math.max(r.w, r.h) - GAP), Math.min(h * 0.17, Math.min(r.w, r.h) - GAP)];
    const long = h * mix(0.24, 0.32, rand());
    const turn = mix(tall ? -Math.PI / 2 : 0, -0.35 + (rand() - 0.5) * 1.1, smooth(clamp(k * 1.4))) + Math.sin(k * Math.PI) * (rand() - 0.5) * 0.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    if (k > 0.97) {
      const f = loose(1, 0.2, node.fill === 'solid' ? 'stock' : KINDS[i % KINDS.length]);
      drawn(f, long);
      // Quill first, as they'll sit in the wing.
      ctx.rotate(Math.PI);
      ctx.translate(-long / 2, 0);
      lay(ctx, f, colors, sheet.dark);
      return ctx.restore();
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
    ctx.moveTo(long / 2, 0);
    ctx.lineTo(mix(long / 2, -long / 2, k), 0);
    ctx.stroke();
    ctx.restore();
  });

  // Seen from the side and flying right: both wings are raised, leading edges first and feathers trailing back to where they came from.
  // The far one is a little smaller and further round, so it shows behind the near one.
  const size = h * 0.7;
  const all = make(false).filter(f => f.side < 0);
  const wing = (x: number, y: number, turn: number, by: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    for (const f of all) {
      drawn(f, size * by);
      const p = pose(f, size * by, () => -0.12);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(1, f.side);
      lay(ctx, f, colors, sheet.dark);
      ctx.restore();
    }
    ctx.restore();
  };
  wing(w * 0.945, h * 0.66, 1.1, 0.84);
  wing(w * 0.93, h * 0.76, 0.46, 1);
};
