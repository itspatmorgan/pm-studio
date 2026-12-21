import { random } from '../dividing-field';
import { drawn, lay, loose, type Feather, type Kind } from '../wings';
import { mix, smooth, clamp, toward, useStage, sheet, type Scene } from './stage';

// Loose feathers on the breeze. They rock as feathers do, and go off from a hand that reaches for them, harder the faster it comes.

const kinds: Kind[] = ['barbs', 'half', 'blank', 'stock', 'barbs', 'half'];
type Loose = { f: Feather; x: number; y: number; a: number; pace: number; from: number; dx: number; dy: number; da: number; vx: number; vy: number; va: number };

const scene: Scene = ({ colors, dark, phone }) => {
  const rand = random(17);
  const [across, down] = phone ? [4, 4] : [10, 3];
  const all: Loose[] = [];
  // One to each part of the paper, and anywhere within it, so they're scattered and never crowded.
  for (let r = 0; r < down; r++)
    for (let c = 0; c < across; c++)
      all.push({
        f: loose(mix(0.5, 1, rand() ** 1.4), 0.2, kinds[(r * 2 + c) % kinds.length]),
        x: (c + 0.5 + (r % 2 ? 0.22 : -0.22) + (rand() - 0.5) * 0.4) / across,
        y: (r + 0.5 + (rand() - 0.5) * 0.45) / down,
        a: -0.5 + (rand() - 0.5) * 2.4 + (rand() > 0.7 ? Math.PI : 0),
        pace: mix(0.5, 0.9, rand()),
        from: rand() * 9,
        dx: 0, dy: 0, da: 0, vx: 0, vy: 0, va: 0,
      });
  let size = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const long = phone ? w * 0.3 : Math.min(170, h * 0.4);
    if (long !== size) {
      size = long;
      all.forEach(o => drawn(o.f, long));
    }
    const pad = phone ? 20 : 70;
    all.forEach((o, i) => {
      const rock = Math.sin(t * o.pace + o.from);
      // Sideways as it tips, and lowest in the middle of each swing.
      const come = still ? 1 : smooth(clamp(open * 2 - o.x));
      const hx = mix(pad, w - pad, o.x) + rock * 22 - (1 - come) * 90;
      const hy = mix(pad * 0.8, h - pad * 0.8, o.y) + Math.cos(2 * (t * o.pace + o.from)) * 7 + (1 - come) * 50;
      if (dt) {
        if (pointer.on) {
          const [rx, ry] = [hx + o.dx - pointer.x, hy + o.dy - pointer.y];
          const far = Math.hypot(rx, ry) || 1;
          const near = Math.exp(-((far / 120) ** 2));
          const quick = Math.min(40, Math.hypot(pointer.vx, pointer.vy));
          o.vx += ((rx / far) * (260 + quick * 45) + pointer.vx * 38) * near * dt * 4;
          o.vy += ((ry / far) * (260 + quick * 45) + pointer.vy * 38) * near * dt * 4;
          o.va += (pointer.vx * 0.12 + (i % 2 ? 1 : -1) * quick * 0.1) * near * dt * 10;
        }
        const drag = 1 - toward(dt, 0.55);
        o.vx = (o.vx - o.dx * 1.6 * dt) * drag;
        o.vy = (o.vy - o.dy * 1.6 * dt) * drag;
        o.va = (o.va - o.da * 1.4 * dt) * drag;
        o.dx += o.vx * dt;
        o.dy += o.vy * dt;
        o.da += o.va * dt;
      }
      if (!come) return;
      ctx.save();
      ctx.globalAlpha = come;
      ctx.translate(hx + o.dx, hy + o.dy);
      ctx.rotate(o.a + rock * 0.32 + o.da);
      ctx.translate((-o.f.length * long) / 2, 0);
      // Tipped a little toward us or away as it rocks.
      ctx.scale(1, 0.82 + 0.18 * Math.cos(t * o.pace * 1.3 + o.from));
      if (come === 1) lay(ctx, o.f, colors, dark);
      else ctx.stroke(o.f.line);
      ctx.restore();
    });
  };
};

export function Breeze() {
  return <canvas ref={useStage(scene)} role="img" aria-label="Loose feathers, rocking on a breeze" {...sheet} />;
}
