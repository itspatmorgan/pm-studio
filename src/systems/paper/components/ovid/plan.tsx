import { drawn, lay, loose } from '../wings';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// A feather drawn as a plan first: its shaft, its stations, its length and its outline in a dashed line, as one step removed from the
// making. Then the feather itself is made over its plan, from the quill to the tip, and lifts off the paper, leaving the one hatched
// shadow a thing that stands off the page casts. The pointer lifts it higher and tips it toward itself.

const scene: Scene = ({ colors, dark, phone }) => {
  const f = loose(1, 0.15, 'barbs');
  let size = 0;
  let lift = 0;
  let [tx, ty] = [0, 0];
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const long = Math.min(w - (phone ? 40 : 160), phone ? w : 780, h * 2.6);
    if (long !== size) {
      size = long;
      drawn(f, long);
    }
    const wide = f.width * long;
    const [x0, y0] = [(w - long) / 2, h * 0.54];
    const tilt = -0.07;
    const plan = smooth(clamp(open / 0.45));
    const made = smooth(clamp((open - 0.35) / 0.45));
    const off = smooth(clamp((open - 0.8) / 0.2));
    const near = pointer.on ? 1 - clamp(Math.hypot(pointer.x - w / 2, pointer.y - y0) / (long * 0.7)) : 0;
    lift = still ? 1 : mix(lift, off * (1 + near * 0.8), toward(dt, 0.3));
    tx = mix(tx, pointer.on ? clamp((pointer.x - w / 2) / long + 0.5) - 0.5 : 0, toward(dt, 0.4));
    ty = mix(ty, pointer.on ? clamp((pointer.y - y0) / h + 0.5) - 0.5 : 0, toward(dt, 0.4));

    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(tilt);

    // The plan: shaft, stations, length and outline, each drawn as far along as the plan has got.
    const reach = plan * long;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([14, 4, 2, 4]);
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(Math.min(reach, long) + 24 * plan, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    const stations = phone ? 6 : 10;
    ctx.beginPath();
    for (let i = 0; i <= stations; i++) {
      const x = (i / stations) * long;
      if (x > reach) break;
      ctx.moveTo(x, -6);
      ctx.lineTo(x, 6);
    }
    ctx.stroke();
    // How long it is, over it, with its ends cut at an angle as an architect draws them.
    const dim = -wide * 0.62 - 26;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, dim - 8);
    if (plan > 0.95) {
      ctx.moveTo(long, -10);
      ctx.lineTo(long, dim - 8);
    }
    ctx.moveTo(0, dim);
    ctx.lineTo(reach, dim);
    for (const x of plan > 0.95 ? [0, long] : [0]) {
      ctx.moveTo(x - 5, dim + 5);
      ctx.lineTo(x + 5, dim - 5);
    }
    ctx.stroke();
    // The ring the quill is cut from, and the arc the tip is drawn round.
    ctx.beginPath();
    ctx.arc(long * 0.08, 0, wide * 0.34, 0, Math.PI * 2 * plan);
    ctx.stroke();
    if (plan > 0.6) {
      ctx.beginPath();
      ctx.arc(long * 0.74, wide * 0.1, wide * 0.72, -1.1, -1.1 + 2.2 * smooth(clamp((plan - 0.6) / 0.4)));
      ctx.stroke();
    }
    ctx.setLineDash([5, 4]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-10, -long, reach + 10, long * 2);
    ctx.clip();
    ctx.stroke(f.line);
    ctx.restore();
    ctx.restore();

    // The shadow it leaves when it lifts: its outline, hatched.
    if (lift > 0.01) {
      ctx.save();
      ctx.clip(f.line);
      ctx.globalAlpha = 0.55 * clamp(lift * 2);
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let x = -wide * 2; x < long + wide * 2; x += 6) {
        ctx.moveTo(x, wide);
        ctx.lineTo(x + wide * 2, -wide);
      }
      ctx.stroke();
      ctx.restore();
    }

    // The feather, made from its quill to its tip over the plan, then lifted off it.
    if (made > 0) {
      ctx.save();
      ctx.translate(-lift * (10 + tx * 16), -lift * (16 + ty * 14));
      ctx.rotate(lift * (tx * 0.04 - 0.015));
      ctx.beginPath();
      ctx.rect(-10, -long, made * (long + 20), long * 2);
      ctx.clip();
      lay(ctx, f, colors, dark);
      ctx.restore();
      // The edge of what's made, as it's made.
      if (made < 1 && !still) {
        ctx.save();
        ctx.globalAlpha = 0.5 + Math.sin(t * 9) * 0.2;
        ctx.beginPath();
        ctx.moveTo(made * long, -wide * 0.5);
        ctx.lineTo(made * long, wide * 0.75);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  };
};

export function Plan() {
  return <canvas ref={useStage(scene, 4.2)} role="img" aria-label="A feather drawn as a plan, with its shaft, its length and its outline, then made over the plan and lifted off it, leaving a hatched shadow" {...sheet} />;
}
