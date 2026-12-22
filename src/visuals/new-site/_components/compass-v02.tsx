import { drawFill, GAP, parts, plan, random, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import { clamp, sheet, smooth, toward, useStage, type Scene } from '@/systems/uads/components/ovid/stage';

// Work's compass as v02 drew it, kept so that version still shows what it was: its knot set square to the line between the
// points, on whichever side was up, so it jumped across when the drawing point passed under or over the still one. The live
// drawing is UADS's ovid/compass.tsx.
//
// The compass, as Ovid tells it of Daedalus's nephew (VIII.247–249): two iron arms joined at one knot, so that while one
// stands still the other draws a circle. Drawn over Home's plan, quiet: a compass sets its point at a corner of the plan and
// slowly draws a circle, and the cells it sweeps past take their patterns; then it lifts and draws the next. A few circles,
// overlapping, and it rests. The pointer brings up the cells near it. It's finished and still where motion is reduced.

type Cell = { node: Node; r: Rect; lit: number; near: number };
type Ring = { x: number; y: number; r: number; from: number };

const leaves = (node: Node, r: Rect, out: Cell[]) => {
  if (!node.kids) return void out.push({ node, r, lit: 0, near: 0 });
  node.grown = 1;
  const [a, b] = parts(node, r);
  leaves(node.kids[0], a, out);
  leaves(node.kids[1], b, out);
};

// Each circle: a pause to set the point, the slow turn, and a breath before the compass lifts.
const [SET, TURN, LIFT] = [1.2, 6.5, 1.6];
const PERIOD = SET + TURN + LIFT;

const scene: Scene = ({ colors, phone }) => {
  let size = '';
  let cells: Cell[] = [];
  let rings: Ring[] = [];
  const build = (w: number, h: number) => {
    const [fx, fy] = [w * (phone ? 0.03 : 0.05), h * 0.06];
    const [fw, fh] = [w - fx * 2, h * 0.88];
    cells = [];
    leaves(plan(fw / fh, phone ? 24 : 60, 23), { x: fx, y: fy, w: fw, h: fh }, cells);
    // The points it's set at: corners of the plan, near where a calm row of overlapping circles would put them.
    const corners = cells.flatMap(c => [
      [c.r.x, c.r.y],
      [c.r.x + c.r.w, c.r.y + c.r.h],
    ]);
    const rand = random(7);
    const at = phone ? [0.32, 0.68] : [0.2, 0.44, 0.66, 0.85];
    rings = at.map((u, i) => {
      const want = [fx + fw * u, fy + fh * (i % 2 ? 0.62 : 0.4)];
      const [x, y] = corners.reduce((a, b) => (Math.hypot(b[0] - want[0], b[1] - want[1]) < Math.hypot(a[0] - want[0], a[1] - want[1]) ? b : a));
      return { x, y, r: h * (phone ? 0.3 : 0.24 + rand() * 0.1), from: -Math.PI / 2 + (rand() - 0.5) * 1.6 };
    });
  };
  // How far round each circle has been drawn, at time t.
  const swept = (t: number, still: boolean) => rings.map((_, i) => (still ? 1 : smooth(clamp((t - i * PERIOD - SET) / TURN))));
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    if (size !== `${w}x${h}`) build(w, h), (size = `${w}x${h}`);
    // It begins once the drawing is well in view.
    const time = still ? Infinity : Math.max(0, t - (1 - open) * 4);
    const done = swept(time, still);
    for (const c of cells) {
      const [cx, cy] = [c.r.x + c.r.w / 2, c.r.y + c.r.h / 2];
      // A cell takes its pattern once a circle it lies in has been swept past it.
      const lit = rings.some((g, i) => {
        const d = Math.hypot(cx - g.x, cy - g.y);
        if (d > g.r) return false;
        const a = (Math.atan2(cy - g.y, cx - g.x) - g.from + Math.PI * 4) % (Math.PI * 2);
        return a <= done[i] * Math.PI * 2;
      });
      c.lit += ((lit ? 1 : 0) - c.lit) * (still ? 1 : toward(dt, 0.9));
      const away = pointer.on ? Math.hypot(cx - pointer.x, cy - pointer.y) : Infinity;
      c.near += (Math.exp(-((away / 120) ** 2)) - c.near) * (still ? 1 : toward(dt, 0.3));
      const [x, y, cw, ch] = [c.r.x + GAP / 2, c.r.y + GAP / 2, c.r.w - GAP, c.r.h - GAP];
      if (cw < 2 || ch < 2) continue;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.13 + 0.18 * c.near;
      drawFill(ctx, 'blank', 0, x, y, cw, ch);
      const show = Math.max(c.lit * (c.node.fill === 'solid' ? 0.24 : 0.36), c.near * 0.3);
      if (show > 0.01) {
        ctx.globalAlpha = show;
        drawFill(ctx, c.node.fill, c.node.pitch, x, y, cw, ch, colors.stock);
      }
    }
    // The circles, as far as each has been drawn.
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1;
    rings.forEach((g, i) => {
      if (done[i] <= 0) return;
      ctx.globalAlpha = done[i] < 1 ? 0.7 : 0.4;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, g.from, g.from + done[i] * Math.PI * 2);
      ctx.stroke();
    });
    // The compass, at the circle it's on: set down, turning, then lifted away; at the last it rests.
    const k = still ? rings.length - 1 : Math.min(rings.length - 1, Math.floor(time / PERIOD));
    const s = still ? PERIOD : time - k * PERIOD;
    const last = k === rings.length - 1;
    const seen = still ? 1 : smooth(clamp(s / (SET * 0.8))) * (last ? 1 : smooth(clamp((PERIOD - s) / (LIFT * 0.8))));
    if (seen <= 0.01) return;
    const g = rings[k];
    const a = g.from + done[k] * Math.PI * 2;
    const [px, py] = [g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r];
    // The knot stands above the middle of its two points, as far as its arms reach.
    const arm = g.r * 0.62;
    const lift = Math.sqrt(arm * arm - (g.r / 2) ** 2);
    const [mx, my] = [(g.x + px) / 2, (g.y + py) / 2];
    // Square to the line between the points, on the side above them, so both arms are the same length.
    let [nx, ny] = [-(py - g.y) / g.r, (px - g.x) / g.r];
    if (ny > 0) [nx, ny] = [-nx, -ny];
    const [kx, ky] = [mx + nx * lift, my + ny * lift];
    ctx.globalAlpha = seen * 0.9;
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(kx, ky);
    ctx.lineTo(px, py);
    ctx.stroke();
    // The knot, and the handle above it.
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(kx, ky - 14);
    ctx.stroke();
    ctx.fillStyle = colors.bg;
    ctx.beginPath();
    ctx.arc(kx, ky, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // The point that stands still, and the one that draws, in sand.
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.stock;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  };
};

export function CompassV02() {
  return (
    <canvas
      ref={useStage(scene, 3)}
      role="img"
      aria-label="A compass over a plan of cells, one arm standing still while the other slowly draws a circle, and the cells it passes taking their patterns"
      {...sheet}
    />
  );
}
