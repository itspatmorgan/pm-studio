import { drawFill, GAP, parts, plan, type Node, type Rect } from '../dividing-field/cells';
import { clamp, sheet, smooth, toward, useStage, type Scene } from './stage';

// The labyrinth as Ovid tells it, like the Maeander, which runs back into itself and sees the waves still to come (VIII.162–166). Drawn
// in Home's plan: its cells, quiet, and one line winding through them that loops back on itself again and again. Each cell it passes
// through keeps its pattern, so the field fills in behind it, and at last the line straightens, rises out of the plan and grows barbs:
// the long way, become a feather. The pointer brings up the cells near it. It's finished and still where motion is reduced.

type Cell = { node: Node; r: Rect; at: number; lit: number; near: number };

const leaves = (node: Node, r: Rect, out: Cell[]) => {
  if (!node.kids) return void out.push({ node, r, at: Infinity, lit: 0, near: 0 });
  node.grown = 1;
  const [a, b] = parts(node, r);
  leaves(node.kids[0], a, out);
  leaves(node.kids[1], b, out);
};

const scene: Scene = ({ colors, phone }) => {
  let size = '';
  let cells: Cell[] = [];
  let path: number[][] = [];
  let river = 0;
  const build = (w: number, h: number) => {
    const [fx, fy] = [phone ? 6 : 20, h * 0.16];
    const [fw, fh] = [w * (phone ? 0.8 : 0.78) - fx, h * 0.82];
    const tree = plan(fw / fh, phone ? 24 : 64, 31);
    cells = [];
    leaves(tree, { x: 0, y: 0, w: fw / fh, h: 1 }, cells);
    for (const c of cells) c.r = { x: fx + c.r.x * fh, y: fy + c.r.y * fh, w: c.r.w * fh, h: c.r.h * fh };
    // A river's own curve (Kinoshita's): its heading swings so far each way that every bend nearly closes on the one before, and the
    // bends grow as it goes, a turn for each place.
    const turns = phone ? 5 : 7;
    const raw: number[][] = [[0, 0]];
    let [x, y, head] = [0, 0, 0];
    const N = 1600;
    for (let i = 1; i <= N; i++) {
      const u = i / N;
      const th0 = (1.75 + 0.45 * u) * (0.92 + 0.08 * Math.sin(u * 11));
      const k = Math.PI * 2 * turns * u;
      head = th0 * Math.sin(k) + th0 ** 3 * (0.012 * Math.cos(3 * k) - 0.025 * Math.sin(3 * k)) - 0.18 * u;
      x += Math.cos(head);
      y -= Math.sin(head);
      raw.push([x, y]);
    }
    const [x0, x1] = [Math.min(...raw.map(p => p[0])), Math.max(...raw.map(p => p[0]))];
    const [y0, y1] = [Math.min(...raw.map(p => p[1])), Math.max(...raw.map(p => p[1]))];
    const sc = Math.min((fw - 60) / (x1 - x0), (fh * 0.7) / (y1 - y0));
    const oy = fy + fh * 0.52 - ((y0 + y1) / 2) * sc;
    path = raw.map(([px, py]) => [fx + 30 + (px - x0) * sc, oy + py * sc]);
    river = path.length;
    // Then it straightens and rises out of the plan to the far corner, as a shaft.
    const [ex, ey] = path[path.length - 1];
    const ends = [
      [ex, ey],
      [ex + (w - ex) * 0.35, ey - fh * 0.05],
      [w * 0.93, fy + fh * 0.05],
      [w * 1.02, -h * 0.1],
    ];
    for (let i = 1; i <= 240; i++) {
      const s = i / 240;
      const v = 1 - s;
      path.push([0, 1].map(k => v * v * v * ends[0][k] + 3 * v * v * s * ends[1][k] + 3 * v * s * s * ends[2][k] + s * s * s * ends[3][k]));
    }
    // When the line first reaches each cell.
    path.forEach(([x, y], i) => {
      for (const c of cells) if (c.at === Infinity && i < river && x > c.r.x + 2 && x < c.r.x + c.r.w - 2 && y > c.r.y + 2 && y < c.r.y + c.r.h - 2) c.at = i / path.length;
    });
  };
  return ({ ctx, w, h, dt, open, pointer, still }) => {
    if (size !== `${w}x${h}`) build(w, h), (size = `${w}x${h}`);
    const p = still ? 1 : clamp(open * 1.05);
    const ease = still ? 1 : toward(dt, 0.5);
    for (const c of cells) {
      c.lit += ((c.at <= p ? 1 : 0) - c.lit) * ease;
      const away = pointer.on ? Math.hypot(c.r.x + c.r.w / 2 - pointer.x, c.r.y + c.r.h / 2 - pointer.y) : Infinity;
      c.near += (Math.exp(-((away / 120) ** 2)) - c.near) * (still ? 1 : toward(dt, 0.3));
      const [x, y, cw, ch] = [c.r.x + GAP / 2, c.r.y + GAP / 2, c.r.w - GAP, c.r.h - GAP];
      if (cw < 2 || ch < 2) continue;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.16 + 0.2 * c.near;
      drawFill(ctx, 'blank', 0, x, y, cw, ch);
      const show = Math.max(c.lit * (c.node.fill === 'solid' ? 0.32 : 0.5), c.near * 0.35);
      if (show > 0.01) {
        ctx.globalAlpha = show;
        drawFill(ctx, c.node.fill, c.node.pitch, x, y, cw, ch, colors.stock);
      }
    }
    // The river, as far as it's run.
    const n = Math.floor(p * (path.length - 1));
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, path[i][0], path[i][1]);
    ctx.stroke();
    // Barbs off the shaft once it's out of the plan, longest a little past its middle.
    const tail = path.length - river;
    for (let i = river + 8; i < Math.min(n, path.length - 2); i += 2) {
      const u = (i - river) / tail;
      const [x, y] = path[i];
      const [nx, ny] = path[i + 1];
      const len0 = Math.hypot(nx - x, ny - y) || 1;
      const [tx, ty] = [(nx - x) / len0, (ny - y) / len0];
      const reach = h * (phone ? 0.16 : 0.2) * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.8 * smooth(clamp((p * path.length - i) / 60));
      for (const s of [-1, 1]) {
        const a = 0.95 * s;
        const [dx, dy] = [tx * Math.cos(a) - ty * Math.sin(a), tx * Math.sin(a) + ty * Math.cos(a)];
        const len = reach * (s < 0 ? 1 : 0.62);
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx * len * 0.55, y + dy * len * 0.55, x + dx * len + tx * len * 0.3, y + dy * len + ty * len * 0.3);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };
};

export function Meander() {
  return <canvas ref={useStage(scene, 7)} role="img" aria-label="A plan of cells, and one line winding through them, looping back on itself, until it rises out of the plan as a feather" {...sheet} />;
}
