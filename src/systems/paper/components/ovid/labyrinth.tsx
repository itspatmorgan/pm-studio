import { random } from '../dividing-field';
import { mix, useStage, sheet, type Scene } from './stage';

// The labyrinth, with a thread through it. It's a real one: there's exactly one way from the door to anywhere in it, and the thread
// always has it. Left alone, it goes to the middle. Pointing anywhere draws it back as far as it has to go, and out again to there.

const TAU = Math.PI * 2;
const RINGS = [1, 8, 16, 16, 32, 32, 32, 64, 64];
const GATE = Math.PI / 2;
type Cell = { ring: number; n: number; next: Cell[]; way?: Cell };

function build(phone: boolean) {
  const counts = phone ? RINGS.slice(0, 7) : RINGS;
  // These two wander the furthest round on their way to the middle.
  const rand = random(phone ? 300 : 85);
  const cells = counts.map((c, ring) => Array.from({ length: c }, (_, n): Cell => ({ ring, n, next: [] })));
  const beside = ({ ring, n }: Cell) => {
    const all: Cell[] = [];
    if (ring > 0) {
      const c = counts[ring];
      if (c > 1) all.push(cells[ring][(n + 1) % c], cells[ring][(n + c - 1) % c]);
      all.push(cells[ring - 1][Math.floor((n * counts[ring - 1]) / c)]);
    }
    if (ring < counts.length - 1) {
      const k = counts[ring + 1] / counts[ring];
      for (let i = 0; i < k; i++) all.push(cells[ring + 1][n * k + i]);
    }
    return all;
  };
  // Walk until there's nowhere new to go, then back to the last place there was.
  const last = counts.length - 1;
  const gate = cells[last][Math.round((GATE / TAU) * counts[last])];
  const been = new Set([gate]);
  const trail = [gate];
  while (trail.length) {
    const here = trail[trail.length - 1];
    // The middle is an end, not a way through.
    const on = here.ring === 0 ? [] : beside(here).filter(c => !been.has(c));
    if (!on.length) {
      trail.pop();
      continue;
    }
    const to = on[Math.floor(rand() * on.length)];
    here.next.push(to);
    to.next.push(here);
    to.way = here;
    been.add(to);
    trail.push(to);
  }
  return { counts, cells, gate, middle: cells[0][0] };
}

const scene: Scene = ({ colors, dark, phone }) => {
  const { counts, cells, gate, middle } = build(phone);
  const rings = counts.length;
  let target = middle;
  let way: [number, number][] = [];
  let long: number[] = [];
  let shown = 0;
  let size = 0;
  const angle = (c: Cell) => ((c.n + 0.5) / counts[c.ring]) * TAU;

  /** The thread from outside the door to a cell, round the rings and straight across them. */
  const route = (to: Cell, step: number) => {
    const list: Cell[] = [];
    for (let c: Cell | undefined = to; c; c = c.way) list.unshift(c);
    const points: [number, number][] = [];
    const mid = (c: Cell) => (c.ring ? (c.ring + 0.5) * step : 0);
    const put = (r: number, a: number) => void points.push([Math.cos(a) * r, Math.sin(a) * r]);
    put((rings + 1.1) * step, angle(gate));
    put(mid(gate), angle(gate));
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      let [from, till] = [angle(a), angle(b)];
      // Across a ring it goes where the opening is, which is at the outer of the two.
      if (b.ring < a.ring) put(mid(b), from);
      else if (b.ring > a.ring && a.ring === 0) from = till;
      if (b.ring !== 0) {
        while (till - from > Math.PI) till -= TAU;
        while (from - till > Math.PI) till += TAU;
        const on = b.ring > a.ring ? mid(a) : mid(b);
        const bits = Math.max(1, Math.ceil((Math.abs(till - from) * on) / 4));
        for (let k = 1; k <= bits; k++) put(on, mix(from, till, k / bits));
        if (b.ring > a.ring) put(mid(b), till);
      }
    }
    return points;
  };
  const measure = (p: [number, number][]) => {
    let sum = 0;
    return p.map((q, i) => (sum += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0));
  };

  return ({ ctx, w, h, dt, open, pointer, still }) => {
    const step = Math.min(w - 48, h) / 2 / (rings + 1.2);
    const [cx, cy] = [w / 2, h / 2 - step * 0.4];
    if (step !== size) {
      size = step;
      way = route(target, step);
      long = measure(way);
      if (still) shown = long[long.length - 1];
    }
    const [dx, dy] = [pointer.x - cx, pointer.y - cy];
    const ring = Math.floor(Math.hypot(dx, dy) / step);
    const want = pointer.on && ring < rings ? (ring < 1 ? middle : cells[ring][Math.floor((((Math.atan2(dy, dx) + TAU) % TAU) / TAU) * counts[ring])]) : middle;
    const there = want === target ? way : route(want, step);
    if (want !== target && !still) {
      let same = 0;
      while (same < way.length && same < there.length && Math.hypot(way[same][0] - there[same][0], way[same][1] - there[same][1]) < 0.01) same++;
      const back = long[Math.max(0, same - 1)] ?? 0;
      // Rewound to where the two ways part, then off down the other.
      if (shown > back + 0.5) shown = Math.max(back, shown - Math.max(1400, (shown - back) * 7) * dt);
      else [target, way, long] = [want, there, measure(there)];
    } else if (open > 0.35) {
      const end = long[long.length - 1];
      shown = Math.min(end, shown + Math.max(500, (end - shown) * 2.2) * dt);
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, step * 0.62, 0, TAU);
    ctx.fillStyle = colors.stock;
    ctx.fill();
    // Thread first, so the walls stand over it.
    const line = new Path2D();
    let tip = way[0];
    for (let i = 0; i < way.length; i++) {
      if (long[i] <= shown) {
        tip = way[i];
        if (i) line.lineTo(...tip);
        else line.moveTo(...tip);
        continue;
      }
      const k = (shown - long[i - 1]) / (long[i] - long[i - 1]);
      tip = [mix(way[i - 1][0], way[i][0], k), mix(way[i - 1][1], way[i][1], k)];
      line.lineTo(...tip);
      break;
    }
    if (shown > 0) {
      const thick = Math.max(3, step * 0.3);
      if (!dark) {
        ctx.lineWidth = thick + 1.5;
        ctx.stroke(line);
      }
      ctx.strokeStyle = colors.stock;
      ctx.lineWidth = thick;
      ctx.stroke(line);
      ctx.strokeStyle = colors.ink;
    }
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    cells.forEach((row, r) => {
      if (!r || open * (rings + 2) < r) return;
      const turn = TAU / counts[r];
      for (const c of row) {
        const a = c.n * turn;
        const inner = c.next.some(o => o.ring === r - 1);
        const along = counts[r] > 1 && c.next.includes(row[(c.n + 1) % counts[r]]);
        if (!inner) {
          ctx.moveTo(Math.cos(a) * r * step, Math.sin(a) * r * step);
          ctx.arc(0, 0, r * step, a, a + turn);
        }
        if (!along) {
          const [x, y] = [Math.cos(a + turn), Math.sin(a + turn)];
          ctx.moveTo(x * r * step, y * r * step);
          ctx.lineTo(x * (r + 1) * step, y * (r + 1) * step);
        }
        if (r === rings - 1 && c !== gate) {
          ctx.moveTo(Math.cos(a) * rings * step, Math.sin(a) * rings * step);
          ctx.arc(0, 0, rings * step, a, a + turn);
        }
      }
    });
    ctx.stroke();
    if (shown > 0) {
      ctx.beginPath();
      ctx.arc(...tip, Math.max(3, step * 0.2), 0, TAU);
      // On sand at night, the line's color would be lost.
      ctx.fillStyle = dark ? colors.bg : colors.ink;
      ctx.fill();
      if (dark) ctx.stroke();
    }
    ctx.restore();
  };
};

export function Labyrinth() {
  return <canvas ref={useStage(scene)} role="img" aria-label="A round labyrinth, with a thread from its door to its middle" {...sheet} />;
}
