import { drawn, lay, loose, type Kind } from '../wings';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// Feathers side by side, the short ones first, as he makes them into a wing: thread across their middles, wax along their ends, and then
// the whole of it bent into a curve. The pointer bends it, from flat at one side of the page to a full curl at the other.

const kinds: Kind[] = ['barbs', 'blank', 'half', 'barbs', 'stock', 'half', 'barbs', 'blank'];

const scene: Scene = ({ colors, dark, phone }) => {
  // It closes the page of fifty principles, so there's a feather for each, or for every other one on a phone.
  const count = phone ? 25 : 50;
  const feathers = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return loose(mix(0.3, 1, smooth(t) * 0.6 + t * 0.4), phone ? 0.11 : 0.09, kinds[i % kinds.length]);
  });
  let size = 0;
  let bend = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const wide = Math.min(w - 64, 1000);
    const long = h * 0.66;
    if (long !== size) {
      size = long;
      feathers.forEach(f => drawn(f, long));
    }
    const bound = smooth(clamp((open - 0.35) / 0.4));
    const want = pointer.on ? mix(0, 1.5, clamp((pointer.x - (w - wide) / 2) / wide)) : 0.62 + (still ? 0 : Math.sin(t * 0.9) * 0.08);
    const set = smooth(clamp((open - 0.65) / 0.35));
    bend = still ? want : mix(bend, want * set, toward(dt, 0.28));
    // Their ends are on a line of one length, however it's bent.
    const along = (gap: number) => {
      const ends: { x: number; y: number; a: number }[] = [];
      let [x, y] = [0, 0];
      for (let i = 0; i < count; i++) {
        const a = (i / (count - 1) - 0.5) * 2 * bend;
        ends.push({ x, y, a });
        x += Math.cos(a) * gap;
        y += Math.sin(a) * gap;
      }
      return ends;
    };
    const ends = along((wide * 0.92) / count);
    // All of it, tips and ends, is kept in the middle of the frame, and drawn smaller when a curl wouldn't fit.
    const xs = ends.flatMap((e, i) => [e.x, e.x + Math.sin(e.a) * feathers[i].length * long]);
    const ys = ends.flatMap((e, i) => [e.y, e.y - Math.cos(e.a) * feathers[i].length * long]);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const fit = Math.min(1, (w - 40) / (right - left), (h * 0.96) / (bottom - top));
    const [ox, oy] = [-(left + right) / 2, -bottom];
    ctx.save();
    ctx.translate(w / 2, h * 0.97 - (h * 0.97 - (bottom - top) * fit) * 0.3);
    ctx.scale(fit, fit);
    const at = (i: number, up: number): [number, number] => {
      const e = ends[i];
      const f = feathers[i];
      return [ox + e.x + Math.sin(e.a) * f.length * long * up, oy + e.y - Math.cos(e.a) * f.length * long * up];
    };
    feathers.forEach((f, i) => {
      const come = smooth(clamp(open * 2.6 - (i / count) * 1.2));
      if (!come) return;
      const e = ends[i];
      ctx.save();
      ctx.translate(ox + e.x, oy + e.y - (1 - come) * 40);
      ctx.rotate(e.a - Math.PI / 2 + (still ? 0 : Math.sin(t * 1.3 + i * 0.5) * 0.012));
      ctx.globalAlpha = come;
      if (come === 1) lay(ctx, f, colors, dark);
      else {
        ctx.stroke(f.line);
      }
      ctx.restore();
    });
    // The thread goes over one and under the next, twice across.
    const through = bound * (count - 1);
    for (const [row, up] of [0.4, 0.46].entries()) {
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      for (let i = 0; i < through; i++) {
        const k = Math.min(1, through - i);
        const [a, b] = [at(i, up), at(i + 1, up)];
        const end = [mix(a[0], b[0], k), mix(a[1], b[1], k)] as const;
        if ((i + row) % 2) continue;
        ctx.moveTo(...a);
        ctx.lineTo(...end);
      }
      ctx.stroke();
    }
    // Wax, along the quills.
    if (bound > 0) {
      const wax = new Path2D();
      wax.moveTo(...at(0, 0.02));
      for (let i = 1; i <= through; i++) wax.lineTo(...at(i, 0.02));
      const thick = phone ? 5 : 9;
      ctx.lineWidth = thick + 2;
      ctx.strokeStyle = dark ? colors.bg : colors.ink;
      ctx.stroke(wax);
      ctx.lineWidth = thick;
      ctx.strokeStyle = colors.stock;
      ctx.stroke(wax);
      ctx.strokeStyle = colors.ink;
    }
    ctx.restore();
  };
};

export function Binding() {
  return <canvas ref={useStage(scene, 3.2)} role="img" aria-label="Feathers in a row, tied with thread and set in wax, bending into the curve of a wing" {...sheet} />;
}
