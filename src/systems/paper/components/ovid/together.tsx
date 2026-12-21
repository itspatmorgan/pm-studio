import { fly, flyer, trail } from './flight';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// Two in flight over the sea, one leading and one a little behind, as a bird leads its young out of the nest. The one behind goes where the
// first has been, a moment later, and its line wanders off and comes back to it. The pointer says where the first goes.

const scene: Scene = ({ colors, dark, phone }) => {
  const lead = flyer(0);
  const young = flyer(2.1);
  /** The leader's height, a sample for every few pixels it has gone, newest first. */
  const was: number[] = [];
  const mine: number[] = [];
  let y = 0.42;
  let walked = 0;
  let drift = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const span = phone ? Math.min(110, w * 0.3) : Math.min(170, h * 0.36);
    const lx = w * (phone ? 0.68 : 0.62);
    const gap = Math.min(w * 0.26, span * 2.2);
    const pace = 70;
    const come = smooth(clamp(open * 1.6));
    const shift = (1 - come) * -w * 0.4;

    // The sea, low, in a few lines.
    ctx.save();
    for (let r = 0; r < (phone ? 3 : 5); r++) {
      const v0 = h * (0.86 + r * 0.035);
      ctx.globalAlpha = mix(0.8, 0.35, r / 5);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const v = v0 + Math.sin(x / (52 + r * 11) + t * 0.6 + r * 1.7) * (2 + r * 0.6);
        if (x) ctx.lineTo(x, v);
        else ctx.moveTo(x, v);
      }
      ctx.stroke();
    }
    ctx.restore();

    const idle = 0.4 + Math.sin(t * 0.5) * 0.08 + Math.sin(t * 0.21 + 2) * 0.05;
    const want = pointer.on ? clamp(pointer.y / h) : idle;
    if (!was.length) for (let i = 0; i < 400; i++) was.push(0.4 + Math.sin(i / 30) * 0.06);
    // Where the first was when it was where the second is now, and a little of its own.
    const back = Math.min(was.length - 1, Math.round(gap / 4));
    drift = mix(drift, Math.sin(t * 1.3) * 0.05 + Math.sin(t * 0.47 + 1) * 0.03, toward(dt || 1, 0.8));
    const yy = (was[back] ?? y) + (still ? 0.02 : drift);
    if (dt) {
      y += (mix(0.18, 0.66, want) - y) * toward(dt, 0.6);
      walked += dt * pace;
      while (walked > 4) {
        walked -= 4;
        was.unshift(y);
        mine.unshift(yy);
        if (was.length > 600) was.pop();
        if (mine.length > 600) mine.pop();
      }
    }

    const line = (list: number[], from: number) => list.map((v, i): [number, number] => [from + shift - i * 4 - walked, v * h]).filter(p => p[0] > -10);
    trail(ctx, line(was, lx), -walked);
    trail(ctx, line(mine.length ? mine : was.slice(back), lx - gap), -walked);

    const lean = (list: number[]) => Math.max(-0.3, Math.min(0.3, ((list[0] ?? 0) - (list[6] ?? 0)) * 8));
    fly(ctx, young, { x: lx - gap + shift, y: yy * h, span: span * 0.64, t, lean: lean(mine), still }, colors, dark);
    fly(ctx, lead, { x: lx + shift, y: y * h, span, t, lean: lean(was), still }, colors, dark);
  };
};

export function Together() {
  return <canvas ref={useStage(scene, 1.6)} role="img" aria-label="Two pairs of wings flying over the sea, a larger one leading and a smaller one following its line" {...sheet} />;
}
