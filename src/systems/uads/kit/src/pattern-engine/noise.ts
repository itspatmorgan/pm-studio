import { rng } from './core';

// 2D simplex noise on the CPU, for the patterns that build geometry once (streamlines, ridgelines, cracks).
// Shaders use the GLSL version in core.ts; both return roughly -1 to 1.

const GRAD = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

export function createNoise(seed: number) {
  const random = rng(seed);
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  const noise = (x: number, y: number) => {
    const s = (x + y) * F2;
    const i = Math.floor(x + s), j = Math.floor(y + s);
    const t = (i + j) * G2;
    const x0 = x - (i - t), y0 = y - (j - t);
    const [i1, j1] = x0 > y0 ? [1, 0] : [0, 1];
    const corners: [number, number, number, number][] = [
      [x0, y0, 0, 0],
      [x0 - i1 + G2, y0 - j1 + G2, i1, j1],
      [x0 - 1 + 2 * G2, y0 - 1 + 2 * G2, 1, 1],
    ];
    let n = 0;
    for (const [cx, cy, di, dj] of corners) {
      const tt = 0.5 - cx * cx - cy * cy;
      if (tt < 0) continue;
      const g = GRAD[perm[((i + di) & 255) + perm[(j + dj) & 255]] & 7];
      n += tt ** 4 * (g[0] * cx + g[1] * cy);
    }
    return 70 * n;
  };

  const fbm = (x: number, y: number, octaves = 4) => {
    let v = 0, amp = 0.5, f = 1;
    for (let o = 0; o < octaves; o++) {
      v += amp * noise(x * f, y * f);
      f *= 2;
      amp *= 0.5;
    }
    return v;
  };

  return { noise, fbm };
}
