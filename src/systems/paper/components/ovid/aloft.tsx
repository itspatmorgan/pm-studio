import { fly, flyer } from './flight';
import { clamp, mix, smooth, useStage, sheet, type Scene } from './stage';

// The wings made and worn: one pair, aloft and holding there, its beat slow and even, as the maker first tries them. Small, for a margin.
// The pointer lifts it a little toward where it is.

const scene: Scene = ({ colors, dark }) => {
  const pair = flyer(0.4);
  let lift = 0;
  return ({ ctx, w, h, t, open, pointer, still }) => {
    const span = Math.min(w * 0.96, h * 1.7);
    lift = mix(lift, pointer.on ? clamp((h / 2 - pointer.y) / h) * 0.6 : 0, 0.06);
    const up = smooth(clamp(open * 1.4));
    const y = h * (0.62 - up * 0.12 - lift * 0.15) + (still ? 0 : Math.sin(t * 0.9) * h * 0.03);
    // Its shadow, on the ground it's left.
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.94, span * (0.32 - up * 0.08), 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    fly(ctx, pair, { x: w / 2, y, span, t: t * 0.55, still }, colors, dark);
  };
};

export function Aloft() {
  const ref = useStage(scene, 2);
  return <canvas ref={ref} role="img" aria-label="A pair of wings, holding in the air" {...sheet} />;
}
