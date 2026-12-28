import { C, L, P, R, TAU, clip, curve, ease, mix, n, poly, range, spread, type Drawing, type Stroke } from './pen';

// A drawing for each of the fifty principles. Every one is a function of a single number from 0 to 1, so it draws itself as it's
// come to, and then the visitor runs it back and forth by moving along it. Each returns strokes on a 120 by 90 sheet.

export const drawings: Drawing[] = [
  // 1. Closed loops, a little rounder each time, until one is right.
  (() => {
    const wobble = spread(4, 48);
    const loop = (x: number, y: number, r: number, a: number, b: number, off: number) => curve(u => {
      const q = r * (1 + off * (0.5 * Math.sin(u * TAU * 2 + a * 9) + 0.35 * Math.sin(u * TAU * 3 + b * 9)));
      return [x + Math.cos(u * TAU) * q, y + Math.sin(u * TAU) * q];
    }) + 'z';
    return t => range(t * 47 + 1).map((i): Stroke => {
      const [x, y] = [11 + (i % 8) * 14, 10 + Math.floor(i / 8) * 14];
      return i === 47 ? [C(x, y, 5.2), 'fill'] : [loop(x, y, 4.8, wobble[i][0], wobble[i][1], 0.62 * (1 - i / 47)), 0.8];
    });
  })(),
  // 2. Daily: a small mark for each day.
  t => range(35).map(i => [R(13 + (i % 7) * 14, 11 + Math.floor(i / 7) * 14.5, 10, 10), 0.5, 0.5] as Stroke).concat(range(t * 35).map(i => [R(13 + (i % 7) * 14, 11 + Math.floor(i / 7) * 14.5 + 7.5, 10, 2.5), 'fill'])),
  // 3. The thing stands, solid, and only then is it measured.
  t => [
    ...[[38, 56, 34, 20], [44, 34, 22, 22.2], [34, 20, 42, 14.2]].map(([x, y, w, h], i): Stroke => [t > i * 0.16 ? R(x, y - 16 * (1 - ease(clip(t, i * 0.16, i * 0.16 + 0.2))), w, h) : '', 'fill']),
    [L(16, 76, 104, 76), 0.8],
    [t > 0.6 ? `${L(90, 20, 90, mix(20, 76, clip(t, 0.6, 0.95)))}${[20, 34, 56].filter(y => mix(20, 76, clip(t, 0.6, 0.95)) >= y).map(y => L(86.5, y, 93.5, y)).join('')}` : '', 0.8],
  ],
  // 4. The perfect one is still in its box. The rough one got out.
  (() => {
    const rough = (x: number, y: number) => curve(u => {
      const r = 14 * (1 + 0.11 * Math.sin(u * TAU * 2 + 3.15) + 0.077 * Math.sin(u * TAU * 3 + 7.2));
      return [x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r];
    }) + 'z';
    return t => [[R(10, 19, 48, 52), 0.8], [C(34, 45, 14), 0.8], [rough(mix(34, 94, ease(t)), 45), 'fill']];
  })(),
  // 5. Shut in, it stays a dot. Let out, it grows.
  (() => {
    const sizes = [2.8, 4.6, 7.4, 11.5];
    return t => {
      let far = 10;
      return [[C(24, 66, 10), 0.9], [C(24, 66, 1.8), 'fill'], ...sizes.map((r, i): Stroke => {
        const at = far + 3 + r;
        far = at + r;
        return [C(24 + Math.cos(-0.5) * at, 66 + Math.sin(-0.5) * at, r * ease(clip(t, i * 0.22, i * 0.22 + 0.3))), i === 3 ? 'fill' : 0.9];
      })];
    };
  })(),
  // 6. Right round the outside first, and then in to the middle.
  (() => {
    const line = (pts: number[][]) => {
      const long = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]));
      // Drawn as far as `k`, with the point it has reached last.
      return (k: number) => {
        let far = k * long.reduce((a, b) => a + b, 0);
        const out = [pts[0]];
        long.forEach((l, i) => {
          if (far <= 0) return;
          const u = Math.min(1, far / l);
          out.push([mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)]);
          far -= l;
        });
        return out;
      };
    };
    const edge = line([[14, 78], [14, 12], [106, 12], [106, 78], [14, 78]]);
    const inside = line([[25, 78], [25, 21], [95, 21], [95, 69], [36, 69], [36, 30], [84, 30], [84, 60], [47, 60], [47, 39], [73, 39], [73, 50], [60, 50]]);
    return t => {
      const [round, on] = [edge(clip(t, 0, 0.5)), inside(clip(t, 0.5, 1))];
      const [x, y] = t < 0.5 ? round[round.length - 1] : on[on.length - 1];
      return [[P(round, t >= 0.5), 3], [t > 0.5 ? P(on) : '', 0.8], [C(x, y, 3.2), 'fill']];
    };
  })(),
  // 7. Push, peak, rest, and each round starts a little higher.
  (() => {
    const f = (u: number): [number, number] => [10 + u * 100, 70 - u * 32 - 13 * (1 - Math.cos(u * TAU * 3)) + 0.5];
    return t => [[curve(f, t, 180), 2], ...range(3).map((i): Stroke => [C(f((i + 0.5) / 3)[0], f((i + 0.5) / 3)[1], 4 * clip(t, (i + 0.5) / 3 - 0.02, (i + 0.5) / 3 + 0.06)), 'fill'])];
  })(),
  // 8. What you can see, what you can make, and the gap closing between them.
  (() => {
    const taste = (u: number): [number, number] => [10 + u * 100, 32 - u * 18];
    const hand = (u: number): [number, number] => [10 + u * 100, 78 - 54 * u ** 2];
    return t => [...range(20 * t + 1).map((i): Stroke => [P([taste(i / 20), hand(i / 20)]), 0.5]), [curve(taste), 0.9], [curve(hand, t), 2.4]];
  })(),
  // 9. Toward where the lines get close and dark.
  t => [...range(42).map((i): Stroke => [L(112 - i * i * 0.061, 12, 112 - i * i * 0.061, 78), 0.7]), [C(mix(10, 104, ease(t)), 45, 6.5), 'fill'], [C(mix(10, 104, ease(t)), 45, 6.5), 1.2]],
  // 10. One leaves the crowd, and has nothing yet.
  t => [...range(30).filter(i => i !== 17).map((i): Stroke => [C(14 + (i % 6) * 11, 23 + Math.floor(i / 6) * 11, 3.6), 'fill']), [C(mix(69, 106, ease(t)), 45, 3.6), 1.1]],
  // 11. Belief bends what's around it.
  t => {
    const bend = (x: number, y: number) => {
      const d = Math.hypot(x - 60, y - 45);
      const pull = t * 15 * Math.exp(-((d / 24) ** 2));
      return d < 0.1 ? [x, y] : [x + ((60 - x) / d) * Math.min(d * 0.85, pull), y + ((45 - y) / d) * Math.min(d * 0.85, pull)];
    };
    return [...range(12).map((i): Stroke => [P(range(41).map(k => bend(10 + i * 9.1, 8 + k * 1.85))), 0.6]), ...range(9).map((i): Stroke => [P(range(51).map(k => bend(10 + k * 2, 8 + i * 9.25))), 0.6]), [C(60, 45, 1 + t * 3), 'fill']];
  },
  // 12. Five are taken from the field and put in order. Their places stay empty.
  (() => {
    const picks = [3, 11, 25, 29, 36];
    return t => range(40).map((i): Stroke => {
      const [x, y] = [12 + (i % 10) * 10.67, [12, 23, 67, 78][Math.floor(i / 10)]];
      const [k, to] = [ease(t), picks.indexOf(i)];
      const s = to < 0 ? 2 : mix(2, 6, k);
      return to < 0 ? [R(x - s, y - s, 4, 4), 0.7] : [R(mix(x, 20 + to * 20, k) - s, mix(y, 45, k) - s, 2 * s, 2 * s), 'fill'];
    });
  })(),
  // 13. A place only one thing fits.
  t => [...range(24).filter(i => i !== 9).map((i): Stroke => [R(24 + (i % 6) * 12, 26 + Math.floor(i / 6) * 12, 12, 12), 0.6]), [R(60, mix(2, 38, ease(t)), 12, 12), 'fill']],
  // 14. Where two fields overlap.
  t => {
    const d = mix(32, 13, ease(t));
    const h = Math.sqrt(Math.max(0, 24 * 24 - d * d));
    return [[C(60 - d, 45, 24), 1], [C(60 + d, 45, 24), 1], [d < 24 ? `M60 ${n(45 - h)}A24 24 0 0 1 60 ${n(45 + h)}A24 24 0 0 1 60 ${n(45 - h)}z` : '', 'fill']];
  },
  // 15. It starts small and solid, and goes out and out.
  t => range(5).map((i): Stroke => {
    const s = i ? mix(0.42, 0.42 + i * 0.42, ease(t)) : 0.42;
    return [curve(u => [60 + 16 * Math.sin(u * TAU) ** 3 * s, 50 - (5 + 13 * Math.cos(u * TAU) - 5 * Math.cos(2 * u * TAU) - 2 * Math.cos(3 * u * TAU) - Math.cos(4 * u * TAU)) * s]) + 'z', i ? 0.9 : 'fill'];
  }),
  // 16. Talent is the layer at the bottom.
  t => [[R(28, 66, 64, 10), 'fill'], ...range(5).map((i): Stroke => [t > i * 0.18 ? R(28 + (1 - ease(clip(t, i * 0.18, i * 0.18 + 0.22))) * 40, 56 - i * 10.5, 64, 9) : '', 0.8])],
  // 17. As high as it will go, and still tied to the ground.
  t => {
    const [x, y] = [mix(34, 88, ease(t)), mix(66, 25, ease(t))];
    const [ux, uy] = [0.6, -0.8];
    const at = (a: number, b: number) => [x + ux * a - uy * b, y + uy * a + ux * b];
    const tail = at(-20, 0);
    return [
      [L(10, 80, 110, 80), 1],
      [`M22 80Q${n(mix(28, 62, ease(t)))} ${n(mix(80, 74, t))} ${n(tail[0])} ${n(tail[1])}`, 0.9],
      // Four panels, with the kite's two sticks showing between them.
      [[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => P([at(a * 0.7, b * 0.7), at(a > 0 ? 13.5 : -20, b * 0.7), at(a * 0.7, b * 12)], true)).join(''), 'fill'],
      [C(22, 80, 2.6), 'fill'],
    ];
  },
  // 18. Everyone else turns. You keep going.
  t => range(10).map((i): Stroke => {
    const own = i === 9;
    return [curve(u => [10 + u * 100, 32 + i * 5 - (own ? 0 : 24 * ease(clip(u, 0.38, 0.78)) * ease(t))]), own ? 3 : 0.7];
  }),
  // 19. A pattern, noticed, and played up.
  t => range(45).map((i): Stroke => [C(12 + (i % 9) * 12, 13 + Math.floor(i / 9) * 16, i % 4 === 2 ? mix(2, 6.4, ease(t)) : 2), i % 4 === 2 ? 'fill' : 0.6]),
  // 20. From one corner to the other, edge to edge.
  t => {
    const [w, h, a, b] = [92, 64, 26, 18];
    const [x, y] = [14, 77];
    const k = clip(t, 0, 0.999);
    // The band fills its frame's two corners exactly, and grows along the diagonal.
    const lead = k * 2;
    const cut = (px: number, py: number) => px / w + py / h;
    const shape = [[0, 0], [a, 0], [w, h - b], [w, h], [w - a, h], [0, b]];
    const kept: number[][] = [];
    shape.forEach((p, i) => {
      const q = shape[(i + 1) % shape.length];
      const [c, d] = [cut(p[0], p[1]), cut(q[0], q[1])];
      if (c <= lead) kept.push(p);
      if (c <= lead !== d <= lead) kept.push([mix(p[0], q[0], (lead - c) / (d - c)), mix(p[1], q[1], (lead - c) / (d - c))]);
    });
    return [[R(x, y - h, w, h), 0.9], [P((t > 0.998 ? shape : kept).map(([p, q]) => [x + p, y - q]), true), 'fill']];
  },
  // 21. One line, with a detour exactly as long as the road.
  (() => {
    const r = 100 / TAU;
    const at = (s: number): [number, number] => (s < 50 ? [10 + s, 62] : s < 150 ? [60 + Math.sin((s - 50) / r) * r, 62 - r + Math.cos((s - 50) / r) * r] : [s - 90, 62]);
    return t => [[curve(u => at(u * 200), t, 200), 2.4]];
  })(),
  // 22. The slope does the work.
  (() => {
    const f = (u: number): [number, number] => [12 + u * 96, 24 + 50 * ease(u)];
    return t => {
      const u = mix(0.07, 0.93, ease(t));
      const [a, b] = [f(u - 0.005), f(u + 0.005)];
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
      return [[curve(f), 1.6], ...range(17).map((i): Stroke => [P([f(i / 16), [f(i / 16)[0], 80]]), 0.5]), [L(12, 80, 108, 80), 0.8], [C(f(u)[0] + Math.sin(turn) * 7.2, f(u)[1] - Math.cos(turn) * 7.2, 6.4), 'fill']];
    };
  })(),
  // 23. Four walls, and a line that makes something of them.
  (() => {
    const fold = (v: number) => Math.abs((((v % 2) + 2) % 2) - 1);
    return t => [[R(27, 12, 66, 66), 2.4], [curve(u => [27 + 66 * fold(u * 10), 12 + 66 * fold(u * 14 + 0.5)], t, 280), 0.7]];
  })(),
  // 24. Like with like.
  (() => {
    const from = spread(31, 18);
    return t => from.map(([x, y], i): Stroke => {
      const [kind, row, k] = [i % 3, Math.floor(i / 3), ease(t)];
      const [p, q] = [mix(14 + x * 92, 20 + kind * 34 + (row % 2) * 12, k), mix(14 + y * 62, 32 + Math.floor(row / 2) * 13, k)];
      return [kind === 0 ? C(p, q, 4.4) : kind === 1 ? R(p - 4.2, q - 4.2, 8.4, 8.4) : P([[p, q - 4.4], [p + 5, q + 4.2], [p - 5, q + 4.2]], true), kind === 1 ? 'fill' : 1];
    });
  })(),
  // 25. Wins, tallied.
  t => range(t * 40).map((i): Stroke => {
    const [g, k] = [Math.floor(i / 5), i % 5];
    const [x, y] = [14 + (g % 4) * 25, 20 + Math.floor(g / 4) * 30];
    return [k < 4 ? L(x + k * 4.4, y, x + k * 4.4 - 0.6, y + 19) : L(x - 3.5, y + 14, x + 16.5, y + 5), 1.2];
  }),
  // 26. You set the pegs. Where it lands is luck.
  (() => {
    const [wide, tall, rows] = [15, 13, 5];
    /** The side it falls to at each peg. */
    const falls = [1, 1, -1, 1, 1];
    const over = falls.map((_, i) => 60 + (wide / 2) * falls.slice(0, i).reduce((a, b) => a + b, 0));
    const last = over[rows - 1] + (wide / 2) * falls[rows - 1];
    const [top, off] = [16, 6.6];
    // Dropped on the first peg, it hops from each to the next, and drops between two posts.
    const ball = (u: number): [number, number] => {
      const at = Math.min(rows, Math.floor(u * (rows + 1)));
      const v = u * (rows + 1) - at;
      if (at === 0) return [60, mix(0, top - off, v * v)];
      const next = at === rows ? last : over[at];
      const [from, to] = [top + (at - 1) * tall - off, at === rows ? 78.5 : top + at * tall - off];
      return [mix(over[at - 1], next, Math.min(1, v * (at === rows ? 1.6 : 1))), mix(from, to, v) - 14 * v * (1 - v)];
    };
    return t => [
      ...range(rows).flatMap(r => range(r % 2 ? 6 : 7).map((i): Stroke => [C(60 + (i - (r % 2 ? 2.5 : 3)) * wide, top + r * tall, 1.6), 'fill'])),
      [range(7).map(i => L(60 + (i - 3) * wide, 68, 60 + (i - 3) * wide, 84)).join('') + L(60 - 3 * wide, 84, 60 + 3 * wide, 84), 1],
      [curve(ball, t, 280), 1.4],
      [C(ball(t)[0], ball(t)[1], 5), 'fill'],
    ];
  })(),
  // 27. Firm banks, and a line free to wander between them.
  (() => {
    const s = (u: number) => 45 - 17 * Math.sin(u * TAU * 0.95);
    const bank = (d: number) => curve(u => [10 + u * 100, s(u) + d]);
    const way = (u: number): [number, number] => [10 + u * 100, s(u) + 7.5 * Math.sin(u * 34) * Math.sin(Math.PI * clip(u, -0.05, 1.05))];
    return t => [[bank(-15), 2.6], [bank(15), 2.6], [curve(way, t, 200), 0.9], [C(way(t)[0], way(t)[1], 2.8), 'fill']];
  })(),
  // 28. One smooth, one stepped, taking turns to lead.
  (() => {
    const wave = (u: number) => 23 * Math.sin(u * TAU * 1.5);
    return t => {
      const k = range(26 * t);
      return [
        [curve(u => [8 + u * 104, 45 - wave(u)], t, 180), 2.6],
        [P([[8, 45], ...k.flatMap(i => { const y = 45 + wave((i + 0.5) / 26); return [[8 + i * 4, y], [12 + i * 4, y]]; }), ...(t === 1 ? [[112, 45]] : [])]), 1],
      ];
    };
  })(),
  // 29. One circle, said four ways.
  (() => {
    const r = 17;
    const half = (d: number) => Math.sqrt(Math.max(0, r * r - d * d));
    const lines = range(8).map(i => -14.7 + i * 4.2);
    const ways: Stroke[] = [
      [C(38, 25, r), 'fill'],
      [lines.map(d => L(82 - half(d), 25 + d, 82 + half(d), 25 + d)).join(''), 1.2],
      [range(64).map(i => { const [x, y] = [((i % 8) - 3.5) * 4.2, (Math.floor(i / 8) - 3.5) * 4.2]; return Math.hypot(x, y) < r - 0.8 ? C(38 + x, 65 + y, 1.25) : ''; }).join(''), 'fill'],
      [lines.map(d => L(82 + d, 65 - half(d), 82 + d, 65 + half(d))).join(''), 2.2],
    ];
    return t => ways.map(([d, w], i): Stroke => [d, w, i ? clip(t, i * 0.25, i * 0.25 + 0.12) : 1]);
  })(),
  // 30. A feather, barb by barb, and then with less and less until one line is enough.
  t => range(4).flatMap((i): Stroke[] => {
    const k = ease(clip(t, i * 0.16, i * 0.16 + 0.34));
    if (!k) return [];
    const x = 14 + i * 28.5;
    // Up the shaft, which bends as it goes, and out from it to either side.
    const on = (u: number, out = 0): [number, number] => [x + 9 * u * u - 3 + out, 82 - 74 * u + Math.abs(out) * -0.1];
    const wide = (u: number) => Math.sin(Math.PI * clip(u, 0.16, 1) ** 1.15) ** 0.62;
    const edge = (side: number) => curve(v => { const u = 0.16 + v * 0.84; return on(u, side * wide(u)); }, k);
    const barbs = (n: number, sides: number[]) => range(n * k).flatMap(j => sides.map(side => { const u = 0.17 + (j / n) * 0.76; const to = Math.min(1, u + 0.1); return P([on(u), on(to, side * wide(to))]); })).join('');
    if (i === 3) return [[curve(u => on(u), k), 2.2]];
    return [[curve(u => on(u), k), i ? 0.9 : 0.7], [edge(-6.5) + edge(9.5), [0.7, 0.8, 1.1][i]], [i === 0 ? barbs(40, [-6.5, 9.5]) : i === 1 ? barbs(13, [9.5]) : '', i ? 0.6 : 0.4]];
  }),
  // 31. One, and every step after is free.
  (() => {
    const widths = [32, 22, 14, 9, 6];
    return t => widths.flatMap((w, i) => {
      const [many, gap] = [2 ** i, [0, 3, 2.4, 1.8, 1.3][i]];
      const h = (70 - gap * (many - 1)) / many;
      const x = 10 + widths.slice(0, i).reduce((a, b) => a + b + 3.6, 0);
      return t * 5 >= i ? range(many).map((j): Stroke => [R(x, 10 + j * (h + gap), w, h), i ? 0.8 : 'fill']) : [];
    });
  })(),
  // 32. Most stay small. One comes up, and you couldn't have said which.
  (() => {
    const seeds = spread(4, 17);
    return t => [
      [L(8, 76, 112, 76), 1.4],
      ...range(17).map((i): Stroke => [L(12 + i * 6, 76, 12 + i * 6, 76 - (i === 11 ? 54 : 4 + seeds[i][0] * 12) * ease(clip(t, seeds[i][1] * 0.4, 1))), i === 11 ? 2 : 0.9]),
      [C(78, 76 - 54 * ease(clip(t, seeds[11][1] * 0.4, 1)), 7 * t), 'fill'],
    ];
  })(),
  // 33. The wave does the carrying.
  (() => {
    const bez = (p: number[][], u: number) => range(2).map(k => (1 - u) ** 3 * p[0][k] + 3 * (1 - u) ** 2 * u * p[1][k] + 3 * (1 - u) * u * u * p[2][k] + u ** 3 * p[3][k]);
    // Up its back, over the lip, back under it, and down its face.
    const parts = [[[8, 74], [36, 74], [42, 14], [74, 14]], [[74, 14], [92, 14], [100, 28], [92, 38]], [[92, 38], [88, 27], [76, 26], [70, 38]], [[70, 38], [62, 56], [80, 74], [112, 74]]];
    return t => {
      // It gets bigger as it comes in.
      const k = mix(0.3, 1, ease(t));
      const wave = (u: number): [number, number] => { const i = Math.min(3, Math.floor(u * 4)); const [x, y] = bez(parts[i], u * 4 - i); return [mix(40 + 60 * t, 112, k) - (112 - x) * k, 74 - (74 - y) * k]; };
      const [a, b] = [wave(0.86), wave(0.88)];
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
      return [[L(8, 74, wave(0)[0], 74) + L(wave(1)[0], 74, 112, 74), 2], [curve(wave, 1, 160), 2], [C(a[0] + Math.sin(turn) * 6.4, a[1] - Math.cos(turn) * 6.4, 5), 'fill']];
    };
  })(),
  // 34. What you can do now, and one step outside it.
  t => {
    const r = mix(0, 35, ease(t));
    return [[C(60, 45, 25), 2.6], [C(60, 45, 35), 0.7], [C(60 + Math.cos(-0.75) * r, 45 + Math.sin(-0.75) * r, 5), 'fill']];
  },
  // 35. What's read fades. What's made stays.
  t => range(6).flatMap((i): Stroke[] => (t * 6 > i - 0.01 ? [[R(10 + i * 17.2, 28, 14, 14), 'fill', [1, 0.6, 0.36, 0.2, 0.1, 0.05][i]], [R(10 + i * 17.2, 48, 14, 14), 'fill']] : [])),
  // 36. Off the last step, and the next one only just there.
  t => {
    const at = t * 4;
    return [
      ...range(4).map((i): Stroke => [L(12 + i * 19, 76 - i * 13, 31 + i * 19, 76 - i * 13), 3]),
      [L(88, 24, 107, 24), 0.7, clip(t, 0.75, 1)],
      [C(21.5 + at * 19, 68 - at * 13 - Math.abs(Math.sin(at * Math.PI)) * 6 - 3 * clip(at, 3, 4), 6), 'fill'],
    ];
  },
  // 37. Many small ones, and the big thing they make.
  (() => {
    const crowd = range(11).flatMap(j => range(12).map(i => [60 + (i - 5.75 + (j % 2) / 2) * 6.6, 45 + (j - 5) * 5.72])).filter(([x, y]) => Math.hypot(x - 60, y - 45) < 32);
    const from = spread(9, crowd.length);
    return t => crowd.map(([x, y], i): Stroke => [C(mix(8 + from[i][0] * 104, x, ease(t)), mix(8 + from[i][1] * 74, y, ease(t)), 2.2), 'fill']);
  })(),
  // 38. Everything in, and one way forward.
  t => [...range(19).map((i): Stroke => [curve(u => [8 + u * 60, mix(8 + i * 4.1, 45, ease(u))], clip(t, 0, 0.75)), 0.6]), [t > 0.7 ? L(68, 45, mix(68, 108, clip(t, 0.7, 1)), 45) : '', 2.4], [C(68, 45, 3.2 * clip(t, 0.6, 0.75)), 'fill']],
  // 39. Shut. So, round it, two ways.
  t => {
    const to = clip(t, 0, 0.35);
    const go = (s: number) => {
      const far = clip(t, 0.35, 1) * 88;
      return P([[52, 45], [52, 45 + s * Math.min(31, far)], ...(far > 31 ? [[52 + far - 31, 45 + s * 31]] : [])]);
    };
    return [[L(10, 45, mix(10, 52, to), 45), 2.2], [R(62, 25, 9, 40), 'fill'], [t > 0.35 ? go(-1) + go(1) : '', 2.2]];
  },
  // 40. The road you're shown, and the one that's yours.
  t => [...range(11).map((i): Stroke => [L(20 + i * 8, 24, 24 + i * 8, 24), 0.9, 0.7]), [curve(u => [16 + u * 92, 24 + 48 * ease(u) + Math.sin(u * 9) * 7 * (1 - u)], t), 2.2], [C(108, 24, 3), 0.7], [C(108, 72, 4 * clip(t, 0.85, 1)), 'fill']],
  // 41. Each thing you keep has a piece of you in it.
  t => [[C(60, 45, 6), 'fill'], ...range(6).flatMap((i): Stroke[] => {
    const g = -Math.PI / 2 + (i / 6) * TAU;
    const [x, y, k] = [60 + Math.cos(g) * 30, 45 + Math.sin(g) * 30, ease(t)];
    return [
      [[C(x, y, 7.4), R(x - 6.6, y - 6.6, 13.2, 13.2), P([[x, y - 9], [x + 8.6, y + 6], [x - 8.6, y + 6]], true), poly(x, y, 8.8, 4), poly(x, y, 8, 6), poly(x, y, 8.2, 5, -Math.PI / 2)][i], 1],
      [C(mix(60, x, k), mix(45, y, k), 2.5), 'fill'],
    ];
  })],
  // 42. Nothing is pushed, and everything turns to it.
  t => {
    const [x, y] = [mix(20, 84, ease(t)), 45 - Math.sin(t * Math.PI) * 18 - 8 * t];
    return [...range(117).map((i): Stroke => {
      const [a, b] = [12 + (i % 13) * 8, 13 + Math.floor(i / 13) * 8];
      const g = Math.atan2(y - b, x - a);
      return [Math.hypot(x - a, y - b) < 9 ? '' : L(a - Math.cos(g) * 2.8, b - Math.sin(g) * 2.8, a + Math.cos(g) * 2.8, b + Math.sin(g) * 2.8), 0.9];
    }), [C(x, y, 6), 'fill']];
  },
  // 43. A scribble, then a loop, then a thing. All one size.
  t => [
    [curve(u => [24 + 14 * Math.sin(u * TAU * 5 + 0.6) * (0.75 + 0.25 * Math.cos(u * TAU * 2)), 45 + 14 * Math.cos(u * TAU * 4) * (0.8 + 0.2 * Math.sin(u * TAU * 3))], clip(t, 0, 0.4), 260), 0.8],
    [t > 0.35 ? curve(u => [60 + Math.sin(u * TAU) * 14, 45 - Math.cos(u * TAU) * 14], clip(t, 0.35, 0.65)) : '', 2],
    [R(82, 59 - 28 * ease(clip(t, 0.65, 0.95)), 28, 28 * ease(clip(t, 0.65, 0.95))), 'fill'],
  ],
  // 44. One thing, and room made for it.
  t => {
    const r = mix(2.6, 20, ease(t));
    return [...range(63).map((i): Stroke => {
      const [x, y] = [16 + (i % 9) * 11, 12 + Math.floor(i / 9) * 11];
      return [Math.hypot(x - 60, y - 45) > r + 3 ? C(x, y, 2.6) : '', 0.8];
    }), [C(60, 45, r), 'fill']];
  },
  // 45. Three corners you know, and one you don't.
  t => {
    const r = 46 * ease(t);
    return [[R(31, 16, 58, 58), 0.8], [`M31 74V16H${n(89 - r)}${r ? `A${n(r)} ${n(r)} 0 0 1 89 ${n(16 + r)}` : ''}V74z`, 'fill']];
  },
  // 46. Everyone stops at the bar. One doesn't.
  t => [
    [L(8, 46, 112, 46), 0.9],
    ...range(8).map((i): Stroke => { const [x, own] = [12 + i * 12.6, i === 5]; const top = own ? mix(80, 8, ease(t)) : mix(80, 49, ease(clip(t * 1.6))); return [R(x, top, 7.8, 80 - top), own ? 'fill' : 0.9]; }),
  ],
  // 47. An hour for an hour, or something that keeps going.
  t => [[L(10, 78, 10 + 100 * t, 78 - 20 * t), 0.9], [curve(u => [10 + u * 100, 78 - 2 * (Math.exp(u * 3.55) - 1)], t), 2.2], [`${L(10, 78, 110, 78)}${L(10, 78, 10, 10)}`, 0.4]],
  // 48. Nothing, nothing, nothing, and then.
  t => [...range(8).map((i): Stroke => [C(11 + i * 10.4, 45, 3.5), 0.9, t * 9 >= i ? 1 : 0.2]), [C(103, 45, 9.5 * ease(clip(t, 0.8, 1))), 'fill']],
  // 49. One whole thing after another.
  t => range(6).flatMap((i): Stroke[] => [[R(10 + i * 16.6, 12 + i * 11.4, 16.6, 9), 0.6], [R(10 + i * 16.6, 12 + i * 11.4, 16.6 * clip(t * 6 - i), 9), 'fill']]),
  // 50. A way out of the labyrinth, and on into what's outside.
  (() => {
    const ring = (i: number) => 8 + i * 6.8;
    const gap = (i: number) => i * 2.3 + 0.6;
    const way: number[][] = [[60, 45]];
    range(5).forEach(i => {
      const far = ring(i) + (i === 4 ? 9 : 3.4);
      const on = (g: number) => [60 + Math.cos(g) * far, 45 + Math.sin(g) * far];
      way.push(on(gap(i)));
      if (i < 4) range(24).forEach(k => way.push(on(mix(gap(i), gap(i + 1), (k + 1) / 24))));
    });
    return t => {
      const seen = way.slice(0, Math.max(1, Math.round(way.length * t)));
      const [x, y] = seen[seen.length - 1];
      return [...range(5).map((i): Stroke => {
        const h = 3 / ring(i);
        return [curve(u => { const g = gap(i) + h + u * (TAU - 2 * h); return [60 + Math.cos(g) * ring(i), 45 + Math.sin(g) * ring(i)]; }), 0.7];
      }), [P(seen), 2.2], [C(x, y, 3.8), 'fill']];
    };
  })(),
];
