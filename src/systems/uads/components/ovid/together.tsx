import { fly, flyer } from './flight';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// Two in flight over the sea, one leading and one following, as a bird leads its young out of the nest. It plays once as it comes on
// screen, as a closing should: the sea draws itself in, then the leader rises in from the left, low, as if from the nest, drawing its
// line, and the young one comes in after it on that same line, a beat behind. Then they're under way: the sea moves under them, the
// line runs out behind and fades, and the young one keeps to the leader's line, wherever the leader goes. The pointer says where.

/** A place the leader has been, on the page, numbered so its dot stays put as the line runs back. */
type Mark = { x: number; y: number; n: number };

const ease = (t: number) => 1 - (1 - t) ** 2;
/** How far apart the marks are, and so the line's dots (every other mark). */
const STEP = 4;

const scene: Scene = ({ colors, dark, phone }) => {
  const lead = flyer(0);
  const young = flyer(2.1);
  let marks: Mark[] = [];
  let [age, sea, y, count, size] = [0, 0, 0.62, 0, ''];

  /** The leader's height, as a share of the drawing's, from the pointer or its own slow wandering. */
  const goal = (t: number, pointer: { on: boolean; y: number }, h: number, cruise: number) => {
    const idle = 0.4 + Math.sin(t * 0.5) * 0.07 + Math.sin(t * 0.21 + 2) * 0.05;
    // On the way in it climbs from low, as if from the nest.
    return mix(0.6, pointer.on && cruise > 0.5 ? mix(0.2, 0.66, clamp(pointer.y / h)) : idle, smooth(clamp(age / 3.4)));
  };

  /** One step of the flight: the line runs back as they go on, and the leader moves and leaves a mark. */
  const step = (dt: number, t: number, w: number, h: number, pointer: { on: boolean; y: number }) => {
    const span = phone ? Math.min(110, w * 0.3) : Math.min(170, h * 0.36);
    const lx = w * (phone ? 0.68 : 0.62);
    age += dt;
    const cruise = smooth(clamp((age - 2.6) / 2.4));
    const run = 70 * cruise * dt;
    sea += 70 * dt * mix(0.25, 1, cruise);
    for (const m of marks) m.x -= run;
    while (marks.length > 2 && marks[1].x < -40) marks.shift();
    y += (goal(t, pointer, h, cruise) - y) * toward(dt, 0.6);
    const x = mix(-span * 0.8, lx, ease(clamp((age - 0.7) / 4.6)));
    const last = marks[marks.length - 1];
    if (!last) marks.push({ x, y: y * h, n: count++ });
    else {
      const d = Math.hypot(x - last.x, y * h - last.y);
      for (let k = 1; k <= Math.floor(d / STEP); k++) {
        const f = (k * STEP) / d;
        marks.push({ x: mix(last.x, x, f), y: mix(last.y, y * h, f), n: count++ });
      }
    }
    return { span, x };
  };

  /** Where on the line, `back` along it from the leader, and which way the line goes there. */
  const along = (back: number, x: number, h: number): { x: number; y: number; lean: number } => {
    let [gone, i] = [0, marks.length - 1];
    let [px, py] = [x, y * h];
    for (; i >= 0; i--) {
      const d = Math.hypot(px - marks[i].x, py - marks[i].y);
      if (gone + d >= back) {
        const f = (back - gone) / (d || 1);
        const [ax, ay] = [mix(px, marks[i].x, f), mix(py, marks[i].y, f)];
        return { x: ax, y: ay, lean: Math.atan2(py - marks[i].y, px - marks[i].x) };
      }
      gone += d;
      [px, py] = [marks[i].x, marks[i].y];
    }
    // Not yet on the page: still where the line starts, out past the left edge.
    const first = marks[0] ?? { x, y: y * h };
    return { x: first.x - (back - gone), y: first.y, lean: 0 };
  };

  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    // Held still (reduced motion, a thumbnail), it's drawn as it is once under way.
    const key = `${w}x${h}`;
    if (still && size !== key) {
      [marks, age, sea, y, count, size] = [[], 0, 0, 0.62, 0, key];
      for (let i = 0; i < 9 * 60; i++) step(1 / 60, i / 60, w, h, { on: false, y: 0 });
    }
    const { span, x } = still ? { span: phone ? Math.min(110, w * 0.3) : Math.min(170, h * 0.36), x: w * (phone ? 0.68 : 0.62) } : open > 0 ? step(dt, t, w, h, pointer) : { span: 0, x: -999 };
    const seaIn = still ? 1 : smooth(clamp(age / 1.6));

    // The sea, low, in a few lines, drawn in from the left, nearer lines a little later and moving a little faster.
    ctx.save();
    const lines = phone ? 3 : 5;
    for (let r = 0; r < lines; r++) {
      const reach = w * smooth(clamp(seaIn * 1.4 - r * 0.08));
      if (reach <= 0) continue;
      const v0 = h * (0.86 + r * 0.035);
      ctx.globalAlpha = mix(0.8, 0.35, r / lines);
      ctx.beginPath();
      for (let sx = 0; sx <= reach; sx += 6) {
        const v = v0 + Math.sin((sx + sea * (0.5 + r * 0.18)) / (52 + r * 11) + t * 0.5 + r * 1.7) * (2 + r * 0.6);
        if (sx) ctx.lineTo(sx, v);
        else ctx.moveTo(sx, v);
      }
      ctx.stroke();
    }
    ctx.restore();
    if (!span) return;

    // The line, a dot for every other mark, fading out toward the left edge and faint just behind the leader, where it's fresh.
    ctx.save();
    ctx.fillStyle = colors.ink;
    for (const m of marks) {
      if (m.n % 2 || m.x < 0) continue;
      ctx.globalAlpha = 0.95 * smooth(clamp(m.x / (w * 0.3))) * clamp((x - m.x) / (span * 0.5));
      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const gap = Math.min(w * 0.26, span * 2.2);
    const behind = along(gap, x, h);
    const leaning = along(span * 0.25, x, h);
    if (behind.x > -span) fly(ctx, young, { x: behind.x, y: behind.y, span: span * 0.64, t, lean: Math.max(-0.35, Math.min(0.35, behind.lean)), still }, colors, dark);
    fly(ctx, lead, { x, y: y * h, span, t, lean: Math.max(-0.35, Math.min(0.35, leaning.lean)), still }, colors, dark);
  };
};

export function Together() {
  return <canvas ref={useStage(scene, 1.6)} role="img" aria-label="Two pairs of wings flying over the sea, a larger one leading and a smaller one following its line" {...sheet} />;
}
