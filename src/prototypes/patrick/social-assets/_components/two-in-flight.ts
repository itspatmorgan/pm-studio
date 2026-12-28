import { drawn, lay, make, pose } from '@/systems/uads/components/wings';
import type { Draw } from './drawing';

// Where About ends: Daedalus flying ahead over the sea and the young one following on his line. Wide pictures suit it, since it's
// mostly sky.

type Point = [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const twoInFlight: Draw = (ctx, w, h, sheet) => {
  const colors = { bg: sheet.bg, ink: sheet.line, stock: sheet.stock };
  // The line both are on, climbing from the left edge.
  const line = (t: number): Point => [mix(-0.02, 0.8, t) * w, h * (0.64 - 0.3 * t ** 1.6 + Math.sin(t * 7.2) * 0.045)];
  // The sun they mustn't come near, in rings, as a cell of the plan has them.
  const sun: Point = [w * 0.925, h * 0.19];
  ctx.lineWidth = 1.25;
  for (let r = h * 0.07; r < h * 0.42; r += h * 0.028) {
    ctx.globalAlpha = 0.75 * (1 - r / (h * 0.44));
    ctx.beginPath();
    ctx.arc(...sun, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = sheet.stock;
  ctx.beginPath();
  ctx.arc(...sun, h * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let n = 0; n < 9; n++) {
    ctx.globalAlpha = mix(0.35, 0.9, n / 8);
    ctx.beginPath();
    for (let x = -4; x <= w + 4; x += 4) {
      const y = h * (0.8 + n * 0.003 * n + n * 0.004) + Math.sin(x / (46 + n * 13) + n * 1.9) * (1.2 + n * 0.6);
      if (x < 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.lineWidth = 2;
  ctx.setLineDash([1, 8]);
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const p = line((i / 200) * 0.88);
    if (i) ctx.lineTo(...p);
    else ctx.moveTo(...p);
  }
  ctx.stroke();
  ctx.restore();

  const fly = (t: number, size: number, beat: number, few: boolean) => {
    const [a, b] = [line(t - 0.02), line(t + 0.02)];
    const [x, y] = line(t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    for (const f of make(few)) {
      drawn(f, size);
      const p = pose(f, size, u => beat * (1 - u * 0.25));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(1, f.side);
      lay(ctx, f, colors, sheet.dark);
      ctx.restore();
    }
    ctx.restore();
  };
  const size = Math.min(h * 0.4, w * 0.1);
  fly(0.5, size * 0.4, -0.42, true);
  fly(0.88, size, -0.2, false);
};
