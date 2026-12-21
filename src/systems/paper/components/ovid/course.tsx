import { drawn, lay, make, pose, type Feather } from '../wings';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// The flight, between the sea and the sun, with the line of where it's been behind it. The pointer says how high. Too near the sun, the
// feathers come off; too near the sea, the wings get heavy.

const TAU = Math.PI * 2;
type Lost = { f: Feather; x: number; y: number; a: number; vy: number; from: number };

const scene: Scene = ({ colors, dark, phone }) => {
  const wings = make(true);
  const been: number[] = [];
  const lost: Lost[] = [];
  let size = 0;
  let y = 0.5;
  let tilt = 0;
  let slow = 0;
  let walked = 0;
  let drop = 0;
  const waves = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const rows = phone ? 5 : 8;
    for (let r = 0; r < rows; r++) {
      const base = h * (0.8 + (0.19 * r) / rows);
      ctx.globalAlpha = mix(0.9, 0.45, r / rows);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const v = base + Math.sin(x / (46 + r * 9) + t * (0.7 + r * 0.06) + r * 1.9) * (3 + r * 0.8) + Math.sin(x / 130 - t * 0.5 + r) * 3;
        if (x) ctx.lineTo(x, v);
        else ctx.moveTo(x, v);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const span = phone ? Math.min(62, w * 0.17) : Math.min(130, h * 0.28);
    if (span !== size) {
      size = span;
      wings.forEach(f => drawn(f, span));
    }
    const fx = w * 0.44;
    // The sun: a disc of sand, and rays that are only lines.
    const [sx, sy, sr] = [w * (phone ? 0.78 : 0.72), h * 0.2, phone ? 24 : Math.min(54, h * 0.11)];
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, TAU);
    ctx.fillStyle = colors.stock;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU + t * 0.03;
      const [from, to] = [sr * 1.18, sr * (i % 2 ? 1.36 : 1.62)];
      ctx.moveTo(sx + Math.cos(a) * from, sy + Math.sin(a) * from);
      ctx.lineTo(sx + Math.cos(a) * to, sy + Math.sin(a) * to);
    }
    ctx.stroke();
    waves(ctx, w, h, t);

    const idle = 0.48 + Math.sin(t * 0.55) * 0.07 + Math.sin(t * 0.23 + 1) * 0.04;
    const want = pointer.on ? clamp(pointer.y / h) : idle;
    const was = y;
    const hot = smooth(clamp((0.34 - y) / 0.18));
    const wet = smooth(clamp((y - 0.66) / 0.14));
    if (dt) {
      y += (mix(0.14, 0.8, smooth(want) * 0.5 + want * 0.5) - y) * toward(dt, 0.55 + wet * 0.8);
      tilt = mix(tilt, clamp(Math.abs((y - was) / dt) * 1.1) * Math.sign(y - was) * 0.5, toward(dt, 0.25));
      slow += dt * mix(5.2, 2.6, wet) * (1 + clamp((was - y) / dt) * 0.8);
      walked += dt * 90;
      while (walked > 4) {
        walked -= 4;
        been.unshift(y * h);
        if (been.length > 400) been.pop();
      }
      drop += dt * hot * 9;
      while (drop > 1 && lost.length < 60) {
        drop -= 1;
        const f = wings[Math.floor(((t * 977) % 1) * wings.length)];
        const p = pose(f, size, () => 0);
        lost.push({ f, x: fx + p.x, y: y * h + p.y, a: p.a, vy: 10, from: t });
      }
    } else if (!been.length) for (let i = 0; i < 300; i++) been.push(h * (0.48 + Math.sin(i / 34) * 0.07));

    // Where it's been, as a line on a chart.
    ctx.lineWidth = 1.5;
    ctx.setLineDash([1, 7]);
    ctx.beginPath();
    been.forEach((v, i) => {
      const x = fx - i * 4 - walked;
      if (x < -8) return;
      if (i) ctx.lineTo(x, v);
      else ctx.moveTo(x, v);
    });
    ctx.lineDashOffset = -walked - been.length * 4;
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = lost.length - 1; i >= 0; i--) {
      const o = lost[i];
      const age = t - o.from;
      o.vy = Math.min(70, o.vy + 60 * dt);
      o.y += o.vy * dt;
      o.x -= 60 * dt;
      if (o.y > h * 0.82) {
        lost.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(o.x + Math.sin(age * 3) * 10, o.y);
      ctx.rotate(o.a + Math.sin(age * 3) * 0.7);
      lay(ctx, o.f, colors, dark);
      ctx.restore();
    }

    const beat = (u: number) => (still ? -0.15 : -0.1 + wet * 0.32 + 0.34 * Math.sin(slow - u * 1.2));
    const rise = smooth(clamp(open * 2));
    for (const [i, f] of wings.entries()) {
      // The ones the sun has had are back by the time it's down again.
      if (hot > 0.35 && (i * 7) % 10 < hot * 5) continue;
      const p = pose(f, size, beat);
      ctx.save();
      ctx.globalAlpha = rise;
      ctx.translate(fx, y * h + (still ? 0 : Math.cos(slow) * size * 0.04));
      ctx.rotate(tilt);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(1, f.side);
      lay(ctx, f, colors, dark);
      ctx.restore();
    }
  };
};

export function Course() {
  return <canvas ref={useStage(scene)} role="img" aria-label="A pair of wings flying between the sea and the sun" {...sheet} />;
}
