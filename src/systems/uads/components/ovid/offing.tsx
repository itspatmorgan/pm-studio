import { drawFill, random, type Fill } from '../dividing-field/cells';
import { clamp, mix, sheet, smooth, toward, useStage, type Scene } from './stage';

// The end of the story, far off, as the vane at the top of About is close up: the sea in fine lines, closer together toward the
// horizon, the islands on it as cells of the plan (Samos on the left, Delos and Paros already behind), and the light of a sun that's
// out of the picture laid on the water. Two small figures go away into the light. The pointer turns the view a little, as a head turns.

const islands: { at: number; wide: number; tall: number; fill: Fill }[] = [
  { at: 0.1, wide: 0.15, tall: 18, fill: 'across' },
  { at: 0.3, wide: 0.045, tall: 8, fill: 'up' },
  { at: 0.37, wide: 0.028, tall: 5, fill: 'upright' },
];

const scene: Scene = ({ colors, phone }) => {
  let look = 0;
  const rand = random(17);
  const seeds = Array.from({ length: 400 }, () => rand());
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    look += ((pointer.on ? pointer.x / w - 0.5 : 0) - look) * (still ? 1 : toward(dt, 0.8));
    const horizon = h * 0.4;
    const sun = w * (phone ? 0.7 : 0.64) - look * 50;
    const k0 = still ? 1 : smooth(clamp(open * 1.2));
    // The light, above the horizon and gone into the paper.
    const glow = ctx.createRadialGradient(sun, horizon, 0, sun, horizon, w * 0.3);
    glow.addColorStop(0, colors.stock);
    glow.addColorStop(1, `${colors.stock}00`);
    ctx.globalAlpha = 0.5 * k0;
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizon - w * 0.3, w, w * 0.3);
    // The islands, as cells on the horizon.
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 0.8;
    for (const is of islands) {
      const x = w * is.at + look * 30 * (1 - is.at);
      const iw = w * is.wide;
      const ih = (phone ? 0.6 : 1) * is.tall;
      ctx.globalAlpha = 0.6 * k0;
      ctx.fillStyle = colors.bg;
      ctx.fillRect(x, horizon - ih, iw, ih);
      drawFill(ctx, is.fill, 3, x, horizon - ih, iw, ih);
    }
    // The sea: lines from the horizon toward us, wider apart and stronger as they come.
    const rows = phone ? 30 : 58;
    for (let r = 0; r < rows; r++) {
      const k = (r + 1) / rows;
      const shown = smooth(clamp(k0 * 1.6 - k * 0.6));
      if (shown <= 0) continue;
      const y0 = horizon + (h * 0.9 - horizon) * k ** 2.1;
      const amp = mix(0.3, 4.5, k);
      const freq = mix(10, 110, k);
      const wave = (x: number) => y0 + Math.sin(x / freq + (still ? 0 : t * mix(0.5, 0.25, k)) + r * 1.7 - look * 2) * amp;
      // Engraved, as broken strokes: long toward us, short and close at the horizon.
      ctx.globalAlpha = mix(0.2, 0.6, k) * shown;
      ctx.lineWidth = mix(0.55, 1, k);
      ctx.strokeStyle = colors.ink;
      ctx.beginPath();
      for (let x = -40, j = 0; x < w; j++) {
        const s1 = seeds[(r * 53 + j) % seeds.length];
        const len = mix(10, 140, k) * (0.4 + s1);
        const gap = mix(3, 26, k) * (0.3 + seeds[(r * 31 + j * 7) % seeds.length]);
        ctx.moveTo(x, wave(x));
        for (let q = x + 5; q < x + len; q += 5) ctx.lineTo(q, wave(q));
        ctx.lineTo(x + len, wave(x + len));
        x += len + gap;
      }
      ctx.stroke();
      // The sun's road on it: broken strokes of sand, wider and longer toward us, glittering.
      const half = mix(w * 0.015, w * 0.2, k ** 0.8);
      const step = mix(3, 11, k);
      ctx.strokeStyle = colors.stock;
      ctx.lineWidth = mix(1, 2.6, k);
      for (let x = sun - half, j = 0; x < sun + half; x += step, j++) {
        const s = seeds[(r * 37 + j) % seeds.length];
        const glint = Math.sin(t * (1 + s * 2) + s * 40 + r);
        if (!still && glint < 0.1) continue;
        const edge = 1 - Math.abs(x - sun) / half;
        ctx.globalAlpha = edge ** 1.2 * (still ? 0.7 : glint) * shown;
        ctx.beginPath();
        ctx.moveTo(x, wave(x) - 0.6);
        ctx.lineTo(x + step * mix(0.4, 0.8, s), wave(x + step * 0.5) - 0.6);
        ctx.stroke();
      }
    }
    // The two of them, small and going smaller into the light: the father ahead.
    const f = still ? 1 : smooth(clamp(open * 0.9));
    ctx.strokeStyle = colors.ink;
    for (const [lead, lag] of [
      [1, 0],
      [0.8, 0.06],
    ]) {
      const g = clamp(f - lag);
      const x = mix(w * 0.34, sun - w * 0.03, g) + (lead === 1 ? w * mix(0.06, 0.035, g) : 0);
      const y = mix(horizon - h * 0.42, horizon - h * 0.1, g) + (still ? 0 : Math.sin(t * 0.9 + lead * 3) * 2) + (lead === 1 ? -h * 0.04 : 0);
      const span = mix(phone ? 30 : 52, phone ? 18 : 30, g) * lead;
      const beat = still ? 0.4 : 0.4 + 0.35 * Math.sin(t * 3.2 + lead * 5);
      ctx.globalAlpha = 0.8 * smooth(clamp(f * 4));
      ctx.lineWidth = 0.9;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + s * span * 0.45, y - span * 0.55 * beat, x + s * span, y - span * 0.2 * beat + span * 0.1);
        ctx.stroke();
        // Barbs off the trailing edge, a few, as on the vane.
        ctx.lineWidth = 0.6;
        for (let b = 1; b <= 4; b++) {
          const u = b / 5;
          const bx = mix(x, x + s * span, u);
          const by = mix(y, y - span * 0.2 * beat + span * 0.1, u) - Math.sin(u * Math.PI) * span * 0.3 * beat;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + s * span * 0.08, by + span * 0.22);
          ctx.stroke();
        }
        ctx.lineWidth = 1;
      }
    }
    ctx.globalAlpha = 1;
  };
};

export function Offing() {
  return <canvas ref={useStage(scene, 6)} role="img" aria-label="Far off, the sea in fine lines, islands low on the horizon, the light of a low sun laid on the water, and two small figures going away into it" {...sheet} />;
}
