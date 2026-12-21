import { random } from '../dividing-field';
import { curve, fly, flyer, trail } from './flight';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// The end of the story, from far off: the labyrinth small on the water behind, the line of the flight leaving its door, and the pair of
// wings far ahead of it, going toward a low sun. The pointer turns the view a little, as a head turns to look back.

const TAU = Math.PI * 2;

const scene: Scene = ({ colors, dark, phone }) => {
  const wings = flyer(0.7);
  const rand = random(23);
  // The walls, as rings with gaps, seen from so far that only their shape is left.
  const walls = Array.from({ length: 5 }, () => {
    const gaps = 2 + Math.floor(rand() * 2);
    return Array.from({ length: gaps }, () => ({ at: rand() * TAU, wide: mix(0.25, 0.5, rand()) }));
  });
  let look = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    look = mix(look, pointer.on ? pointer.x / w - 0.5 : 0, toward(dt || 1, 0.6));
    const horizon = h * 0.58;
    // The sun, low over the water, half of it gone.
    const [sx, sr] = [w * (phone ? 0.8 : 0.82) - look * 20, phone ? 26 : Math.min(48, h * 0.11)];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -200, w, horizon + 200);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(sx, horizon, sr, 0, TAU);
    ctx.fillStyle = colors.stock;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // The sea, its lines closer together the further off they are.
    for (let r = 0; r < (phone ? 7 : 11); r++) {
      const k = r / 10;
      const v0 = horizon + (h - horizon) * k * k;
      ctx.globalAlpha = mix(0.35, 0.85, k);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const v = v0 + Math.sin(x / mix(18, 70, k) + t * 0.4 + r * 1.3 - look * 3) * mix(0.6, 3, k);
        if (x) ctx.lineTo(x, v);
        else ctx.moveTo(x, v);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // The labyrinth, behind, flattened by the distance.
    const [lx, ly] = [w * (phone ? 0.2 : 0.17) + look * 30, horizon + (h - horizon) * 0.42];
    const R = phone ? 34 : Math.min(84, h * 0.17);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(1, 0.34);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.18, 0, TAU);
    ctx.fillStyle = colors.bg;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.16, 0, TAU);
    ctx.fillStyle = colors.stock;
    ctx.fill();
    ctx.lineWidth = 1.6;
    walls.forEach((gaps, r) => {
      const rad = R * (0.3 + (r / 4) * 0.7);
      const sorted = [...gaps].sort((a, b) => a.at - b.at);
      sorted.forEach((g, i) => {
        const next = sorted[(i + 1) % sorted.length];
        ctx.beginPath();
        ctx.arc(0, 0, rad, g.at + g.wide / 2, next.at - next.wide / 2 + (i === sorted.length - 1 ? TAU : 0));
        ctx.stroke();
      });
    });
    ctx.restore();

    // The flight: from the door, up and away to the wings.
    const door: [number, number] = [lx, ly + R * 0.34];
    const [wx, wy] = [w * (phone ? 0.66 : 0.66) - look * 40, horizon - h * (phone ? 0.3 : 0.34)];
    const path = curve(door, [lx + w * 0.12, ly + h * 0.12], [mix(lx, wx, 0.55), wy + h * 0.2], [wx, wy], 90);
    const k = still ? 1 : smooth(clamp(open * 1.1));
    const n = Math.max(1, Math.round(k * (path.length - 1)));
    trail(ctx, path.slice(0, n + 1), -t * 14);
    if (k > 0.1) {
      const [x, y] = path[n];
      fly(ctx, wings, { x, y: y + (still ? 0 : Math.sin(t * 0.8) * 3), span: mix(phone ? 70 : 110, phone ? 48 : 72, k), t, lean: 0.06, still, alpha: smooth(clamp((k - 0.1) * 4)) }, colors, dark);
    }
  };
};

export function Away() {
  return <canvas ref={useStage(scene, 4.5)} role="img" aria-label="Far off, the labyrinth small on the water, a line of flight leaving its door, and a pair of wings ahead of it going toward a low sun" {...sheet} />;
}
