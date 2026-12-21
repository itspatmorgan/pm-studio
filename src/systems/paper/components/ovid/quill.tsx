import { drawCell, parts, plan, type Node, type Rect } from '../dividing-field/cells';
import { clamp, mix, sheet, smooth, toward, useStage, type Scene } from './stage';

// A feather cut by the plan: its outline, natural, divided inside by Home's cells, mechanical, each holding a fill from the key or sand.
// The cells run along the shaft, so the plan reads as barbs at a distance and as a plan up close. It divides slowly as it comes into
// view, from a few large cells to many, and sways a very little, as a feather held up to the light does. The pointer lifts the cells
// near it off the paper.

const BARE = 0.14;
const spread = (v: number) => clamp(v / 0.22) ** 0.6 * (1 - clamp((v - 0.55) / 0.45) ** 1.8) ** 0.75;
/** No rings: in a strip they read as holes, not as a feather. */
const settle = (node: Node) => {
  if (node.fill === 'rings') node.fill = 'across';
  node.kids?.forEach(settle);
};

const scene: Scene = ({ colors, dark, phone }) => {
  const ASPECT = phone ? 3.2 : 3.6;
  // A plan for each side of the shaft, laid out long and squeezed along it, so its cells are strips across the vane, as barbs are.
  const halves = [plan(ASPECT * 2 * 2.4, phone ? 40 : 70, 47), plan(ASPECT * 2 * 2.4, phone ? 40 : 70, 53)];
  halves.forEach(settle);
  const pointerAt = { x: 0, y: 0 };
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const L = Math.min(w * 0.94, h * 3.4);
    const wide = L / ASPECT / 2;
    const angle = -0.2 + (still ? 0 : 0.012 * Math.sin(t * 0.35));
    const [ox, oy] = [w / 2 - (Math.cos(angle) * L) / 2, h * 0.56 - (Math.sin(angle) * L) / 2];
    // The shaft bends a little; the vane's edge follows it.
    const bend = (_x: number) => 0;
    const edge = (v: number, side: number) => bend(v * L) + side * spread(clamp((v - BARE) / (1 - BARE))) * wide * (side < 0 ? 0.84 : 1);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(angle);
    // The pointer, in the feather's own frame.
    if (pointer.on) {
      const [px, py] = [pointer.x - ox, pointer.y - oy];
      pointerAt.x = px * Math.cos(-angle) - py * Math.sin(-angle);
      pointerAt.y = px * Math.sin(-angle) + py * Math.cos(-angle);
    }
    // Its outline: one side out to the tip, the other back.
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const v = i / 120;
      ctx.lineTo(v * L, edge(v, -1));
    }
    for (let i = 120; i >= 0; i--) {
      const v = i / 120;
      ctx.lineTo(v * L, edge(v, 1));
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();
    // The plan, divided as far as it has opened.
    const k = still ? 1 : smooth(clamp(open));
    const cells: [Node, Rect][] = [];
    const walk = (node: Node, r: Rect) => {
      if (!node.kids) return void cells.push([node, r]);
      node.grown += ((node.at <= k * 1.05 ? 1 : 0) - node.grown) * (still ? 1 : toward(dt, 1.1));
      if (node.grown < 0.002) return void cells.push([node, r]);
      const [a, b] = parts(node, r);
      walk(node.kids[0], a);
      walk(node.kids[1], b);
    };
    // Each side leans toward the tip, as barbs do: its plan is sheared along the shaft, fills and all.
    const LEAN = 0.85;
    halves.forEach((half, side) => {
      cells.length = 0;
      walk(half, { x: L * BARE - wide * LEAN, y: side ? 0 : -wide, w: L * (1 - BARE) + wide * LEAN, h: wide });
      ctx.save();
      ctx.transform(1, 0, side ? LEAN : -LEAN, 1, 0, 0);
      for (const [node, r] of cells) {
        const cx = r.x + r.w / 2 + (side ? LEAN : -LEAN) * (r.y + r.h / 2);
        const away = pointer.on ? Math.hypot(cx - pointerAt.x, r.y + r.h / 2 - pointerAt.y) : Infinity;
        const want = node.rest * 0.5 + 9 * Math.exp(-((away / 110) ** 2));
        node.rise += (want - node.rise) * (still ? 1 : toward(dt, 0.35));
      }
      cells.sort((a, b) => a[0].rise - b[0].rise).forEach(([node, r]) => {
        ctx.strokeStyle = colors.ink;
        ctx.fillStyle = colors.ink;
        ctx.lineWidth = 0.7;
        // Sand glows on night paper, so there it's a step quieter.
        drawCell(ctx, node, r, colors.bg, dark, dark ? `${colors.stock}80` : colors.stock);
      });
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    // The shaft, over it, and bare below the vane.
    ctx.strokeStyle = colors.ink;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = (i / 80) * L * mix(0.2, 1, k);
      ctx.lineTo(x, bend(x));
    }
    ctx.lineWidth = phone ? 1.6 : 2.2;
    ctx.stroke();
    ctx.restore();
  };
};

export function Quill() {
  return <canvas ref={useStage(scene, 6)} role="img" aria-label="A feather whose vane is divided into a plan's cells, each filled with a pattern or sand" {...sheet} />;
}
