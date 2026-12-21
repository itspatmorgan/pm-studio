import { parts, plan, random, type Node, type Rect } from '../dividing-field/cells';
import { fly, flyer } from './flight';
import { clamp, mix, sheet, smooth, toward, useStage, type Scene } from './stage';

// The way out, with the sea made of the plan. Home's cells lie on the water in perspective, small and close at the horizon and wide
// toward us, and each holds the sea as the key would draw it: ruled lines at its own pitch, breathing slowly, or a cell left as paper. The
// plan divides as it comes into view, as on Home. A low sun out of the picture lays a road of sand across the cells under it, and far off
// a pair of wings holds above the water. The pointer lifts the cells near it a little. Nothing here hurries.

type Cell = { node: Node; r: Rect };
type Kind = 'ruled' | 'paper' | 'lean';

const scene: Scene = ({ colors, dark, phone }) => {
  // Laid out near square, so on the water, squeezed toward the horizon, its cells lie long and low.
  const A = phone ? 0.7 : 1.1;
  const tree = plan(A, phone ? 60 : 110, 11);
  const rand = random(5);
  const kinds = new Map<Node, { kind: Kind; phase: number; rise: number }>();
  const kindOf = (node: Node) => {
    let k = kinds.get(node);
    if (!k) {
      const r = rand();
      k = { kind: r < 0.86 ? 'ruled' : r < 0.95 ? 'paper' : 'lean', phase: rand() * 6.28, rise: 0 };
      kinds.set(node, k);
    }
    return k;
  };
  const wings = flyer(0.3);
  let look = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    look += ((pointer.on ? pointer.x / w - 0.5 : 0) - look) * (still ? 1 : toward(dt, 1.4));
    const horizon = h * 0.36;
    const bottom = h * 1.02;
    const sun = w * (phone ? 0.68 : 0.63) - look * 24;
    const k0 = still ? 1 : smooth(clamp(open));
    // Perspective: a cell's place on the water, from the horizon (0) to us (1).
    const Y = (v: number) => horizon + (bottom - horizon) * v ** 2.3;

    // The light, gone into the paper over the horizon.
    const glow = ctx.createRadialGradient(sun, horizon, 0, sun, horizon, w * 0.32);
    glow.addColorStop(0, colors.stock);
    glow.addColorStop(1, `${colors.stock}00`);
    ctx.globalAlpha = (dark ? 0.32 : 0.55) * k0;
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizon - w * 0.32, w, w * 0.32);
    ctx.globalAlpha = 1;

    // The plan, growing as it opens, laid flat on the water.
    const cells: Cell[] = [];
    const walk = (node: Node, r: Rect) => {
      if (!node.kids) return void cells.push({ node, r });
      node.grown += ((node.at <= k0 * 1.05 ? 1 : 0) - node.grown) * (still ? 1 : toward(dt, 0.9));
      if (node.grown < 0.002) return void cells.push({ node, r });
      const [a, b] = parts(node, r);
      walk(node.kids[0], a);
      walk(node.kids[1], b);
    };
    walk(tree, { x: 0, y: 0, w: A, h: 1 });
    const sx = w / A;
    for (const { node, r } of cells) {
      const k = kindOf(node);
      const [y0, y1] = [Y(r.y), Y(r.y + r.h)];
      const near = (y1 - horizon) / (bottom - horizon);
      const gap = mix(0.8, 4, near);
      const x = r.x * sx + gap / 2;
      const cw = r.w * sx - gap;
      const ch = y1 - y0 - gap;
      if (cw < 1 || ch < 0.6) continue;
      const cx = x + cw / 2;
      const away = pointer.on ? Math.hypot(cx - pointer.x, (y0 + y1) / 2 - pointer.y) : Infinity;
      k.rise += (Math.exp(-((away / 140) ** 2)) - k.rise) * (still ? 1 : toward(dt, 0.6));
      const lift = k.rise * mix(1, 6, near);
      const top = y0 + gap / 2 - lift;
      // Its edge, faint, as the plan's.
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = mix(0.03, 0.1, near) + 0.25 * k.rise;
      ctx.strokeRect(x, top, cw, ch);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, top, cw, ch);
      ctx.clip();
      const pitch = mix(2.2, 9, near) * (0.85 + (k.phase % 1) * 0.4);
      if (k.kind === 'ruled') {
        // The sea in ruled lines, each breathing on its own slow swell.
        ctx.globalAlpha = mix(0.36, 0.7, near);
        ctx.lineWidth = mix(0.45, 0.9, near);
        ctx.beginPath();
        for (let v = top + pitch * 0.6; v < top + ch; v += pitch) {
          for (let q = x; q <= x + cw + 6; q += 6) {
            const y = v + Math.sin(q / mix(14, 60, near) + t * 0.35 + k.phase + v * 0.05) * mix(0.25, 1.6, near);
            if (q === x) ctx.moveTo(q, y);
            else ctx.lineTo(q, y);
          }
        }
        ctx.stroke();
      } else if (k.kind === 'lean') {
        ctx.globalAlpha = mix(0.16, 0.4, near);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        const step = pitch * 1.6;
        for (let c = -ch; c < cw + ch; c += step) {
          ctx.moveTo(x + c, top + ch);
          ctx.lineTo(x + c + ch, top);
        }
        ctx.stroke();
      }
      // The sun's road: sand across the cells under it, strongest at its middle, slowly glinting.
      const half = mix(w * 0.012, w * 0.11, near);
      const on = 1 - Math.abs(cx - sun) / (half + cw / 2);
      if (on > 0) {
        ctx.strokeStyle = colors.stock;
        ctx.lineWidth = mix(1.1, 2.6, near);
        for (let v = top + pitch * 0.6; v < top + ch; v += pitch) {
          const glint = still ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.7 + v * 0.3 + k.phase);
          ctx.globalAlpha = Math.min(1, on ** 0.8 * glint * 1.4) * (dark ? 0.75 : 1) * k0;
          const a = Math.max(x, sun - half * (0.6 + 0.4 * Math.sin(v + k.phase)));
          const b = Math.min(x + cw, sun + half * (0.6 + 0.4 * Math.cos(v * 1.3 + k.phase)));
          if (b <= a) continue;
          ctx.beginPath();
          ctx.moveTo(a, v - 0.5);
          ctx.lineTo(b, v - 0.5);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // The sea goes into the paper toward us and at either side, so it has no edge but the horizon.
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const down = ctx.createLinearGradient(0, horizon, 0, bottom);
    down.addColorStop(0, '#0000');
    down.addColorStop(0.8, '#0000');
    down.addColorStop(1, '#000f');
    ctx.fillStyle = down;
    ctx.fillRect(0, horizon - 2, w, bottom - horizon + 4);
    const across = ctx.createLinearGradient(0, 0, w, 0);
    across.addColorStop(0, '#000f');
    across.addColorStop(0.08, '#0000');
    across.addColorStop(0.92, '#0000');
    across.addColorStop(1, '#000f');
    ctx.fillStyle = across;
    ctx.fillRect(0, horizon - 2, w, bottom - horizon + 4);
    ctx.restore();
    // Far off, over the light, the wings, holding.
    const f = still ? 1 : smooth(clamp((open - 0.35) * 1.6));
    if (f > 0)
      fly(ctx, wings, { x: sun - w * 0.06 - look * 10, y: horizon - h * 0.17 + (still ? 0 : Math.sin(t * 0.6) * 3), span: phone ? 30 : 44, t: t * 0.5, lean: 0.04, still, alpha: f * 0.75 }, colors, dark);
  };
};

export function Tide() {
  return <canvas ref={useStage(scene, 7)} role="img" aria-label="The sea made of a plan's cells, each ruled like water, finer toward the horizon, with a road of low sunlight across them and a pair of wings far off" {...sheet} />;
}
