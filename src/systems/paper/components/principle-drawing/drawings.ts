import { random } from '../dividing-field';

// A drawing for each of the fifty principles. Every one is a function of a single number from 0 to 1, so it draws itself as it's
// come to, and then the visitor runs it back and forth by moving along it. Each returns strokes on a 120 by 90 sheet.

/** A path, and its line weight, or 'fill'. A third value makes it fainter. */
type Stroke = [d: string, weight?: number | 'fill', opacity?: number];
export type Drawing = (t: number) => Stroke[];

const n = (v: number) => v.toFixed(2);
const L = (a: number, b: number, c: number, d: number) => `M${n(a)} ${n(b)}L${n(c)} ${n(d)}`;
const C = (x: number, y: number, r: number) => (r <= 0.05 ? '' : `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`);
const R = (x: number, y: number, w: number, h: number) => (w <= 0 || h <= 0 ? '' : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`);
const P = (pts: number[][], close = false) => (pts.length ? `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${close ? 'z' : ''}` : '');
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clip = (t: number, a = 0, b = 1) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
const range = (k: number) => Array.from({ length: Math.max(0, Math.round(k)) }, (_, i) => i);
/** A curve, drawn as far as `to`. */
const curve = (f: (u: number) => [number, number], to = 1, steps = 90) => P(range(steps * to + 1).map(i => f(i / steps)));
const spread = (seed: number, k: number) => {
  const r = random(seed);
  return range(k).map(() => [r(), r(), r()]);
};
const poly = (x: number, y: number, r: number, sides: number, turn = 0) => P(range(sides).map(i => [x + Math.cos(turn + (i / sides) * Math.PI * 2) * r, y + Math.sin(turn + (i / sides) * Math.PI * 2) * r]), true);
const TAU = Math.PI * 2;

const many = spread(4, 70);
const sky = spread(12, 34);
const bits = spread(31, 18);

export const drawings: Drawing[] = [
  // 1. Quantity is the path to quality: lopsided circles, until one is right.
  t => [
    ...range(Math.round(t * 69) + 1).map((i): Stroke => {
      const [x, y] = [9 + (i % 10) * 11.4, 11 + Math.floor(i / 10) * 11.4];
      const off = (1 - i / 69) * 2.6;
      return [curve(u => { const r = 4.2 + off * (0.5 * Math.sin(u * TAU * 2 + many[i][0] * 9) + 0.3 * Math.sin(u * TAU * 3 + many[i][1] * 9)); return [x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r]; }, 1 - off * 0.05, 32), 0.6, 0.75];
    }),
    [t > 0.98 ? C(9 + 9 * 11.4, 11 + 6 * 11.4, 4.4) : '', 'fill'],
  ],
  // 2. Daily: a small mark for each day.
  t => range(35).map(i => [R(13 + (i % 7) * 14, 11 + Math.floor(i / 7) * 14.5, 10, 10), 0.5, 0.5] as Stroke).concat(range(t * 35).map(i => [R(13 + (i % 7) * 14, 11 + Math.floor(i / 7) * 14.5 + 7.5, 10, 2.5), 'fill'])),
  // 3. Make first: the thing stands before anyone has measured it.
  t => [
    ...[[46, 66, 28, 12], [50, 54, 20, 12], [42, 44, 36, 10], [56, 28, 9, 16], [52, 20, 17, 8]].map(([x, y, w, h], i): Stroke => [R(x, y - 26 * (1 - ease(clip(t, i * 0.1, i * 0.1 + 0.16))), w, t > i * 0.1 ? h : 0), 1.1]),
    ...[[86, 20, 78], [93, 44, 78]].map(([x, a, b], i): Stroke => [t > 0.62 ? `${L(x, a, x, mix(a, b, clip(t, 0.62 + i * 0.14, 0.82 + i * 0.16)))}${L(x - 2, a, x + 2, a)}${t > 0.96 ? L(x - 2, b, x + 2, b) : ''}` : '', 0.5]),
    [L(20, 78, 100, 78), 0.5],
  ],
  // 4. Published beats perfect: a circle not quite closed, already on its way.
  t => [
    [R(14, 18, 44, 54), 0.6],
    [curve(u => [mix(36, 88, ease(t)) + Math.cos(-1.2 + u * TAU * 0.9) * 14, 45 + Math.sin(-1.2 + u * TAU * 0.9) * 14]), 2],
    ...range(5).map((i): Stroke => [L(mix(36, 62, t) - 4, 37 + i * 4, mix(36, 70, t) - 2, 37 + i * 4), 0.5, t * 0.7]),
  ],
  // 5. Ideas need air: let out, they grow.
  t => [
    [curve(u => [32 + Math.cos(-0.5 + u * 5.5) * 17, 58 + Math.sin(-0.5 + u * 5.5) * 17]), 1.1],
    ...range(7).map((i): Stroke => {
      const k = clip(t * 1.5 - i * 0.1);
      return [C(mix(32, 48 + i * 10, k), mix(58, 47 - i * 5.4, k), mix(1, 2 + i * 1.5, k)), i === 6 ? 'fill' : 0.7];
    }),
  ],
  // 6. The extremes inform the mean: reach further out, and the middle moves.
  t => {
    const at = mix(44, 66, ease(t));
    const bell = (u: number): [number, number] => [8 + u * 104, 70 - 46 * Math.exp(-(((8 + u * 104 - at) / mix(9, 20, t)) ** 2))];
    return [[L(8, 70, 112, 70), 0.5], [curve(bell), 1.2], [L(at, 70, at, 18), 0.5], [C(mix(30, 13, t), 70, 2.6), 'fill'], [C(mix(58, 107, t), 70, 2.6), 'fill']];
  },
  // 7. Effort, performance, recovery, a little higher each time round.
  t => {
    const f = (u: number): [number, number] => [8 + u * 104, 68 - u * 34 - Math.max(0, Math.sin(u * TAU * 4)) * 18 + Math.max(0, -Math.sin(u * TAU * 4)) * 5];
    return [[L(8, 68, 112, 34), 0.5, 0.5], [curve(f, t, 160), 1.4], [C(...f(Math.round(t * 160) / 160), 2.4), 'fill']];
  },
  // 8. The gap between what you can see and what you can make yet.
  t => {
    const taste = (u: number): [number, number] => [10 + u * 100, 40 - u * 24];
    const hand = (u: number): [number, number] => [10 + u * 100, 80 - 62 * u ** 2.2];
    return [...range(t * 34).map((i): Stroke => [P([taste(i / 34), hand(i / 34)]), 0.5, 0.7]), [curve(taste), 1], [curve(hand, t), 1.8]];
  },
  // 9. Toward where the lines get close and dark.
  t => [...range(42).map((i): Stroke => [L(112 - i * i * 0.061, 12, 112 - i * i * 0.061, 78), 0.7]), [C(mix(10, 104, ease(t)), 45, 6.5), 'fill'], [C(mix(10, 104, ease(t)), 45, 6.5), 1.2]],
  // 10. A nobody: one leaves the crowd.
  t => [...range(40).filter(i => i !== 22).map((i): Stroke => [C(12 + (i % 8) * 8, 18 + Math.floor(i / 8) * 13, 2.8), 'fill']), [C(mix(60, 104, ease(t)), mix(44, 45, t), 2.8), 1]],
  // 11. Belief bends what's around it.
  t => {
    const bend = (x: number, y: number) => {
      const d = Math.hypot(x - 60, y - 45);
      const pull = t * 15 * Math.exp(-((d / 24) ** 2));
      return d < 0.1 ? [x, y] : [x + ((60 - x) / d) * Math.min(d * 0.85, pull), y + ((45 - y) / d) * Math.min(d * 0.85, pull)];
    };
    return [...range(12).map((i): Stroke => [P(range(41).map(k => bend(10 + i * 9.1, 8 + k * 1.85))), 0.6]), ...range(9).map((i): Stroke => [P(range(51).map(k => bend(10 + k * 2, 8 + i * 9.25))), 0.6]), [C(60, 45, 1 + t * 3), 'fill']];
  },
  // 12. Curation: a few, chosen and put in order.
  t => many.slice(0, 48).map(([x, y], i): Stroke => {
    const chosen = i % 8 === 3;
    const k = ease(t);
    const [a, b] = [10 + x * 100, 10 + y * 70];
    const [p, q] = chosen ? [mix(a, 20 + Math.floor(i / 8) * 16, k), mix(b, 45, k)] : [a, b];
    return [R(p - (chosen ? mix(2, 5, k) : 2), q - (chosen ? mix(2, 5, k) : 2), chosen ? mix(4, 10, k) : 4, chosen ? mix(4, 10, k) : 4), chosen ? 'fill' : 0.5, chosen ? 1 : 1 - k * 0.75];
  }),
  // 13. A place only one thing fits.
  t => [...range(24).filter(i => i !== 9).map((i): Stroke => [R(24 + (i % 6) * 12, 26 + Math.floor(i / 6) * 12, 12, 12), 0.6]), [R(60, mix(2, 38, ease(t)), 12, 12), 'fill']],
  // 14. Where two fields overlap.
  t => {
    const d = mix(32, 13, ease(t));
    const h = Math.sqrt(Math.max(0, 24 * 24 - d * d));
    return [[C(60 - d, 45, 24), 1], [C(60 + d, 45, 24), 1], [d < 24 ? `M60 ${n(45 - h)}A24 24 0 0 1 60 ${n(45 + h)}A24 24 0 0 1 60 ${n(45 - h)}z` : '', 'fill']];
  },
  // 15. Love goes out and out.
  t => range(9).map((i): Stroke => {
    const s = (i + 1) * mix(0.3, 1, t) * 0.235;
    return [curve(u => [60 + 16 * Math.sin(u * TAU) ** 3 * s, 42 - (13 * Math.cos(u * TAU) - 5 * Math.cos(2 * u * TAU) - 2 * Math.cos(3 * u * TAU) - Math.cos(4 * u * TAU)) * s]), i ? 0.7 : 'fill'];
  }),
  // 16. Talent is the layer at the bottom.
  t => [[R(28, 66, 64, 10), 'fill'], ...range(5).map((i): Stroke => [t > i * 0.18 ? R(28 + (1 - ease(clip(t, i * 0.18, i * 0.18 + 0.22))) * 40, 56 - i * 10.5, 64, 9) : '', 0.8])],
  // 17. The sweet spot, between too far and not far enough.
  t => {
    const f = (u: number): [number, number] => [10 + u * 100, 74 - 52 * Math.sin(u * Math.PI)];
    const at = 0.06 + 0.44 * ease(t);
    return [[curve(f), 1.1], [L(10, 74, 110, 74), 0.5], [C(f(at)[0], f(at)[1] - 4.4, 4.4), 'fill'], [L(f(at)[0], f(at)[1], f(at)[0], 74), 0.5]];
  },
  // 18. Everyone turns. You don't have to.
  t => range(13).map((i): Stroke => {
    const own = i === 6;
    return [curve(u => [10 + u * 100, 25 + i * 4.8 + (own ? 0 : -21 * ease(clip(u, 0.4, 0.75)) * t)]), own ? 2.4 : 0.6];
  }),
  // 19. A pattern, noticed, and played up.
  t => range(45).map((i): Stroke => [C(12 + (i % 9) * 12, 13 + Math.floor(i / 9) * 16, i % 4 === 2 ? mix(2, 6.4, ease(t)) : 2), i % 4 === 2 ? 'fill' : 0.6]),
  // 20. All the way across.
  t => [[R(10, 10, 100, 70), 0.6], [P([[10, 80], [mix(10, 110, t), mix(80, 10, t)]]), mix(1, 13, t)]],
  // 21. One line gets there. The other finds things on the way.
  t => [[L(10, 72, 10 + 100 * t, 72), 2], [curve(u => [10 + u * 100 + Math.sin(u * 21) * 9, 38 + Math.sin(u * 13) * 15 + Math.cos(u * 30) * 8], t, 240), 0.8], [C(10, 72, 2), 'fill']],
  // 22. Downhill to the work.
  t => {
    const f = (u: number): [number, number] => [12 + u * 92, 26 + 48 * ease(u)];
    const at = ease(t) * 0.94;
    return [[curve(f), 1.2], ...range(15).map((i): Stroke => [P([f(i / 15), [f(i / 15)[0], 80]]), 0.4, 0.6]), [C(f(at)[0] + 2, f(at)[1] - 6.4, 5.6), 'fill'], [L(12, 80, 104, 80), 0.5]];
  },
  // 23. Inside a box, a line has to get interesting.
  t => {
    const fold = (v: number, w: number) => w - Math.abs((v % (2 * w)) - w);
    return [[R(26, 11, 68, 68), 1.6], [P(range(t * 1500 + 1).map(i => [26 + fold(i * 1.0 + 9, 68), 11 + fold(i * 0.73 + 31, 68)])), 0.5]];
  },
  // 24. Like with like.
  t => bits.map(([x, y], i): Stroke => {
    const kind = i % 3;
    const row = Math.floor(i / 3);
    const k = ease(t);
    const [p, q] = [mix(14 + x * 92, 24 + kind * 32 + (row % 2) * 10, k), mix(12 + y * 66, 30 + Math.floor(row / 2) * 13, k)];
    return [kind === 0 ? C(p, q, 4) : kind === 1 ? R(p - 3.6, q - 3.6, 7.2, 7.2) : poly(p, q, 4.6, 3, -Math.PI / 2), kind === 1 ? 'fill' : 0.9];
  }),
  // 25. Wins, tallied.
  t => range(t * 40).map((i): Stroke => {
    const [g, k] = [Math.floor(i / 5), i % 5];
    const [x, y] = [14 + (g % 4) * 25, 20 + Math.floor(g / 4) * 30];
    return [k < 4 ? L(x + k * 4.4, y, x + k * 4.4 - 0.6, y + 19) : L(x - 3.5, y + 14, x + 16.5, y + 5), 1.2];
  }),
  // 26. Put enough near enough, and things meet.
  t => [...sky.flatMap(([x, y], i) => sky.slice(i + 1).map(([p, q]): Stroke => [Math.hypot((x - p) * 104, (y - q) * 74) < t * 25 ? L(8 + x * 104, 8 + y * 74, 8 + p * 104, 8 + q * 74) : '', 0.5])), ...sky.map(([x, y, s]): Stroke => [C(8 + x * 104, 8 + y * 74, 1 + s * 1.6), 'fill'])],
  // 27. A steady hand, and everything flows round it.
  t => {
    const [x, y] = [mix(30, 88, t), 45 - Math.sin(t * Math.PI) * 14];
    return [...range(16).map((i): Stroke => [curve(u => {
      const [a, b] = [6 + u * 108, 9 + i * 4.8];
      const d = Math.hypot(a - x, (b - y) * 1.2);
      return [a, b + Math.sign(b - y || 1) * 12 * Math.exp(-((d / 15) ** 2))];
    }), 0.7]), [C(x, y, 6), 'fill']];
  },
  // 28. Two hands, one freehand and one stepped, changing places.
  t => {
    const wave = (u: number) => Math.sin(u * TAU * 1.75);
    return [[curve(u => [8 + u * 104, 45 - wave(u) * 22], t, 160), 2], [P(range(27 * t + 1).flatMap(i => [[8 + i * 3.85, 45 + wave(i / 27) * 22], [8 + (i + 1) * 3.85, 45 + wave(i / 27) * 22]])), 0.9]];
  },
  // 29. One idea, in every shape it can take.
  t => {
    const k = ease(t);
    const out = [[26, 22], [94, 22], [26, 68], [94, 68]];
    return [...out.map(([x, y]): Stroke => [L(60, 45, mix(60, x, k), mix(45, y, k)), 0.5, 0.6]), [C(60, 45, 6), 'fill'], ...(k > 0.6 ? ([[`M16 14h20v16h-20z`, 0.9], [curve(u => [82 + u * 24, 22 + Math.sin(u * 26) * 8 * Math.sin(u * Math.PI)]), 0.9], [range(4).map(i => L(16, 61 + i * 4.6, i === 3 ? 28 : 36, 61 + i * 4.6)).join(''), 0.9], ['M84 60h20v16h-20zM91 64l7 4l-7 4z', 0.9]] as Stroke[]) : [])];
  },
  // 30. The bull, down to what makes it a bull.
  t => [
    ['M24 40C34 28 50 34 62 33C76 32 90 30 97 37C103 44 99 54 93 58C74 64 54 62 40 57C30 56 22 50 24 40z', 0.8, 1 - clip(t, 0.5, 0.75)],
    ...range(24).map((i): Stroke => [L(33 + i * 2.6, 37 + Math.sin(i) * 2, 30 + i * 2.6, 54 + Math.cos(i * 2) * 3), 0.5, 1 - clip(t, i * 0.015, 0.1 + i * 0.015)]),
    ['M38 57v20h6l2-18M52 61v16h5l2-15M80 61l1 16h5l1-18M92 58l2 19h4l0-26', 0.8, 1 - clip(t, 0.5, 0.75)],
    ['M24 41C17 42 13 47 14 52C18 55 24 53 28 50', 0.8, 1 - clip(t, 0.5, 0.75)],
    ['M20 41C13 38 12 29 17 25M27 37C27 30 32 26 37 27', 1.6],
    ['M27 37C52 30 80 30 97 38L97 77M27 37C18 42 16 50 24 51C36 55 40 60 42 77M42 60C62 64 80 63 94 56M98 40C107 44 105 56 108 62', 1.8, clip(t, 0.45, 0.85)],
  ],
  // 31. One, then as many as you like.
  t => range(8).flatMap(i => {
    const s = 40 * 0.72 ** i;
    const x = 8 + (40 * (1 - 0.72 ** i)) / 0.28 * 0.76;
    const k = Math.min(2 ** i, 24);
    const tall = 70 / k;
    return t * 8 >= i ? range(k).map((j): Stroke => [R(x, 10 + j * tall + tall * 0.08, s * 0.66, tall * 0.84), i ? 0.5 : 'fill']) : [];
  }),
  // 32. What comes up, comes up. Tend the ground.
  t => [[L(8, 64, 112, 64), 1.2], ...range(17).map((i): Stroke => {
    const tall = (i === 11 ? 48 : 4 + many[i][0] * 15) * ease(clip(t, many[i][1] * 0.4, 1));
    return [`${L(12 + i * 6, 64, 12 + i * 6, 64 - tall)}${C(12 + i * 6, 64 - tall, i === 11 ? 4.4 * t : 0)}`, i === 11 ? 1.8 : 0.8];
  }), ...range(17).map((i): Stroke => [C(12 + i * 6, 69 + many[i][2] * 11, 1.1), 'fill', 0.6])],
  // 33. Ride the one that's carrying you.
  t => {
    const f = (u: number, p: number): [number, number] => [6 + u * 108, 56 - 30 * Math.exp(-(((u - p) / 0.17) ** 2)) + Math.sin(u * 20) * 1.2];
    const p = 0.2 + t * 0.56;
    const at = f(p + 0.075, p);
    return [...range(7).map((i): Stroke => [curve(u => [f(u, p)[0], f(u, p - i * 0.016)[1] + i * 4.2]), i ? 0.5 : 1.4]), [P([[at[0] - 7, at[1] - 5], [at[0] + 6, at[1] + 4]]), 2.2], [C(at[0] + 1.5, at[1] - 7, 3), 'fill']];
  },
  // 34. Just past the edge, until it isn't the edge.
  t => [...range(6).map((i): Stroke => [C(60, 45, 6 + i * 6.4), 0.5, i < 1 + t * 5 ? 1 : 0.25]), [C(60, 45, 9 + t * 25), 1.6], [C(60 + (13 + t * 25) * Math.cos(-0.7), 45 + (13 + t * 25) * Math.sin(-0.7), 3.2), 'fill']],
  // 35. What you read fades. What you made stays.
  t => [[L(10, 78, 110, 78), 0.5], [curve(u => [10 + u * 100, 76 - 58 * Math.exp(-u * 4)], t), 0.8], [curve(u => [10 + u * 100, 76 - 58 * Math.min(1, 0.68 + 0.32 * Math.exp(-u * 3))], t), 2.2]],
  // 36. The step is there once you've put your foot out.
  t => {
    const at = t * 6;
    return [...range(7).map((i): Stroke => [L(12 + i * 14, 74 - i * 9, 26 + i * 14, 74 - i * 9), 1.6, clip(at - i + 1)]), [C(19 + at * 14, 69 - at * 9 - Math.abs(Math.sin(at * Math.PI)) * 5, 3.8), 'fill']];
  },
  // 37. A scene: everyone joined to everyone.
  t => {
    const at = range(13).map(i => [60 + Math.cos((i / 13) * TAU) * 34, 45 + Math.sin((i / 13) * TAU) * 34]);
    return [...at.flatMap((a, i) => at.slice(i + 1).map((b, j): Stroke => [(i * 5 + j * 3) % 24 < t * 24 ? P([a, b]) : '', 0.4])), ...at.map(([x, y]): Stroke => [C(x, y, 2.5), 'fill'])];
  },
  // 38. Everything in, and one way forward.
  t => [...range(19).map((i): Stroke => [curve(u => [8 + u * 60, mix(8 + i * 4.1, 45, ease(u))], clip(t, 0, 0.75)), 0.6]), [t > 0.7 ? L(68, 45, mix(68, 108, clip(t, 0.7, 1)), 45) : '', 2.4], [C(68, 45, 3.2 * clip(t, 0.6, 0.75)), 'fill']],
  // 39. One way is shut. Look at the rest.
  t => {
    const out: Stroke[] = [];
    const grow = (x: number, y: number, dir: number, deep: number, shut: boolean) => {
      const k = clip(t * 5 - deep);
      if (k <= 0 || deep > 4) return;
      const [p, q] = [x + 22, y + dir];
      out.push([P([[x, y], [mix(x, p, k), mix(y, q, k)]]), shut ? 0.6 : 1.1]);
      if (shut) return void (k === 1 && out.push([L(p, q - 6, p, q + 6), 3]));
      if (k === 1) [-1, 1].forEach(s => grow(p, q, (s * 18) / (deep + 1), deep + 1, deep === 1 && s === -1 && dir < 0));
    };
    grow(6, 45, 0, 0, false);
    return out;
  },
  // 40. The road you're shown, and the one that's yours.
  t => [...range(11).map((i): Stroke => [L(20 + i * 8, 24, 24 + i * 8, 24), 0.9, 0.7]), [curve(u => [16 + u * 92, 24 + 48 * ease(u) + Math.sin(u * 9) * 7 * (1 - u)], t), 2.2], [C(108, 24, 3), 0.7], [C(108, 72, 4 * clip(t, 0.85, 1)), 'fill']],
  // 41. Things that mean something, kept close.
  t => {
    const turn = t * 1.4 - 1.4;
    const on = (i: number) => [60 + Math.cos(turn + (i / 8) * TAU) * 32, 45 + Math.sin(turn + (i / 8) * TAU) * 32];
    return [[C(60, 45, 32), 0.4, 0.5], [C(60, 45, 5), 'fill'], ...range(8).map((i): Stroke => {
      const [x, y] = on(i);
      return [[C(x, y, 5), R(x - 4.4, y - 4.4, 8.8, 8.8), poly(x, y, 6, 3, -1.57), poly(x, y, 5.6, 6), `${C(x, y, 5)}${C(x, y, 2)}`, poly(x, y, 6, 4), `${L(x - 5, y, x + 5, y)}${L(x, y - 5, x, y + 5)}`, poly(x, y, 5.6, 5, -1.57)][i], 1.1];
    })];
  },
  // 42. Nothing is pushed, and everything turns to it.
  t => {
    const [x, y] = [mix(14, 106, t), 45 + Math.sin(t * TAU) * 16];
    return [...range(117).map((i): Stroke => {
      const [a, b] = [12 + (i % 13) * 8, 9 + Math.floor(i / 13) * 9];
      const g = Math.atan2(y - b, x - a);
      return [L(a - Math.cos(g) * 3, b - Math.sin(g) * 3, a + Math.cos(g) * 3, b + Math.sin(g) * 3), 0.8];
    }), [C(x, y, 4.6), 'fill']];
  },
  // 43. A scribble, then a loop, then a thing.
  t => [[curve(u => [24 + Math.sin(u * 31) * 12 + Math.cos(u * 17) * 4, 45 + Math.cos(u * 23) * 13 + Math.sin(u * 41) * 4], clip(t, 0, 0.4), 200), 0.7], [curve(u => [60 + Math.cos(u * TAU * 3) * (13 - u * 2), 45 + Math.sin(u * TAU * 3) * (13 - u * 2)], clip(t, 0.35, 0.7), 140), 0.9], [R(83, 32, 26, 26 * clip(t, 0.7, 1)), 'fill']],
  // 44. One thing, and then the others.
  t => [...range(60).map((i): Stroke => {
    const [x, y] = [9 + (i % 10) * 11.3, 11 + Math.floor(i / 10) * 13.6];
    return [Math.hypot(x - 66, y - 45) > 4 + t * 22 ? C(x, y, 2.6) : '', 0.6];
  }), [C(66, 45, 2.6 + t * 18), 'fill']],
  // 45. New enough to notice, familiar enough to want.
  t => range(7).map((i): Stroke => {
    const on = Math.round(t * 4) === i;
    const r = 6.4 * (on ? 1.35 : 1);
    return [P(range(72).map(k => {
      const g = (k / 72) * TAU;
      const square = r / Math.max(Math.abs(Math.cos(g)), Math.abs(Math.sin(g)));
      return [15 + i * 15 + Math.cos(g) * mix(square * 0.9, r * (1 + 0.42 * Math.sin(g * 5 + i)), i / 6), 45 + Math.sin(g) * mix(square * 0.9, r * (1 + 0.42 * Math.sin(g * 5 + i)), i / 6)];
    }), true), on ? 'fill' : 0.8];
  }),
  // 46. Aim past it.
  t => [[R(96, 46, 5, 32), 0.7], [L(8, 78, 112, 78), 0.5], ...range(5).map((i): Stroke => [curve(u => [12 + u * 86, 78 - Math.sin(u * 1.9) * (14 + i * 12.5)]), 0.4, 0.4]), [curve(u => [12 + u * 86, 78 - Math.sin(u * 1.9) * 70], t), 1.8], [C(12 + t * 86, 78 - Math.sin(t * 1.9) * 70, 3), 'fill']],
  // 47. An hour for an hour, or something that keeps going.
  t => [[L(10, 78, 10 + 100 * t, 78 - 20 * t), 0.9], [curve(u => [10 + u * 100, 78 - 2 * (Math.exp(u * 3.55) - 1)], t), 2.2], [`${L(10, 78, 110, 78)}${L(10, 78, 10, 10)}`, 0.4]],
  // 48. Nothing, nothing, nothing, and then.
  t => [...range(9).map((i): Stroke => [C(11 + i * 9.4, 45, 2.8), 0.7, t * 9 >= i ? 1 : 0.2]), [C(99, 45, 4.4 * clip(t, 0.88, 1)), 'fill'], ...range(12).map((i): Stroke => [P([[99 + Math.cos((i / 12) * TAU) * 7, 45 + Math.sin((i / 12) * TAU) * 7], [99 + Math.cos((i / 12) * TAU) * mix(7, 14, clip(t, 0.9, 1)), 45 + Math.sin((i / 12) * TAU) * mix(7, 14, clip(t, 0.9, 1))]]), 0.9, clip(t, 0.9, 0.94)])],
  // 49. One whole thing after another.
  t => range(6).flatMap((i): Stroke[] => [[R(10 + i * 16.6, 12 + i * 11.4, 16.6, 9), 0.6], [R(10 + i * 16.6, 12 + i * 11.4, 16.6 * clip(t * 6 - i), 9), 'fill']]),
  // 50. A way out of the labyrinth.
  t => {
    const ring = (i: number) => 8 + i * 6.4;
    const gap = (i: number) => i * 2.3 + 0.6;
    const way: number[][] = [];
    range(5).forEach(i => {
      const r = i ? ring(i - 1) + 3.2 : 0;
      const [from, to] = [i ? gap(i - 1) : gap(0), gap(i)];
      range(16).forEach(k => way.push([60 + Math.cos(mix(from, to, k / 15)) * r, 45 + Math.sin(mix(from, to, k / 15)) * r]));
    });
    const [gx, gy] = [Math.cos(gap(4)), Math.sin(gap(4))];
    way.push([60 + gx * 40, 45 + gy * 40], [60 + gx * 44, 45 + gy * 44]);
    const seen = way.slice(0, Math.max(1, Math.round(way.length * t)));
    const [x, y] = seen[seen.length - 1];
    return [...range(5).map((i): Stroke => [curve(u => [60 + Math.cos(gap(i) + 3 / ring(i) + u * (TAU - 6 / ring(i))) * ring(i), 45 + Math.sin(gap(i) + 3 / ring(i) + u * (TAU - 6 / ring(i))) * ring(i)]), 1]), [P(seen), 0.7], [C(x, y, 2.4), 'fill']];
  },
];
