import { ease, rng, type Pattern } from '../core';
import { createInk, createLines, polylineSegments } from '../ink';
import { createNoise } from '../noise';

// Line patterns: geometry is built once; each frame only the shader moves, reveals or lights it.

const HASH = `float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }`;

// ── Noise sphere ──────────────────────────────────────────────────────────────

export const sphere: Pattern = {
  id: 'sphere',
  label: 'Noise sphere',
  motion: 'A lumpy globe of latitude lines turns; the pointer tilts and turns it.',
  stillAt: 0,
  settings: { scale: { label: 'Size', min: 0.5, max: 1.3, step: 0.05 }, detail: { label: 'Lines', min: 0.4, max: 2, step: 0.05 } },
  create(ctx) {
    const { noise } = createNoise(ctx.seed);
    const random = rng(ctx.seed);
    // The seed picks the globe's character: from a gentle swell to deep lobes, broad or fine (deep lobes stay broad, so they never turn to spikes).
    const lump = 0.06 + random() ** 1.5 * 0.22, freq = 0.8 + random() * (1.8 - (lump - 0.06) * 4), rest = 0.15 + random() * 0.65, start = random() * Math.PI * 2;
    const lats = Math.round(40 * ctx.settings.detail), steps = 180, segments: number[] = [];
    for (let i = 1; i < lats; i++) {
      const phi = (i / lats) * Math.PI;
      let prev: number[] | null = null;
      for (let j = 0; j <= steps; j++) {
        const th = (j / steps) * Math.PI * 2;
        const x = Math.sin(phi) * Math.cos(th), y = Math.cos(phi), z = Math.sin(phi) * Math.sin(th);
        // a 2D noise read on two projections stands in for 3D noise: enough to make the surface uneven
        const d = 1 + lump * (noise(x * freq + 3, y * freq) + noise(z * freq, y * freq + 7)) * 0.7;
        const point = [x * d, y * d, z * d, 0];
        if (prev) segments.push(...prev, ...point, i, 0, 0, 0);
        prev = point;
      }
    }
    const ink = createInk(ctx);
    const lines = createLines(ctx, {
      segments: new Float32Array(segments),
      extra: 'uniform float uTurn; uniform float uTilt;',
      place: `vec3 place(vec4 p) {
  float cr = cos(uTurn), sr = sin(uTurn), ct = cos(uTilt), st = sin(uTilt);
  float x1 = p.x * cr - p.z * sr, z1 = p.x * sr + p.z * cr, y1 = p.y * ct - z1 * st, z2 = p.y * st + z1 * ct;
  float k = 3.0 / (3.0 - z2), r = min(uArt.x, uArt.y) * ${(0.4 / ((1 + lump * 1.2) * 1.18)).toFixed(4)} * uSize;
  return vec3(uArt.x * 0.5 + x1 * r * k, uArt.y * 0.5 - y1 * r * k, z2);
}`,
      style: `
float lineWidth(vec4 data, float depth) { return depth > 0.0 ? 1.1 : 0.7; }
float lineAlpha(vec4 data, float depth, float along, float across, vec2 pos) { return mix(0.14, 0.85, smoothstep(-0.08, 0.08, depth)); }`,
    });
    let turn = 0, tilt = rest;
    return {
      draw(frame) {
        const ptr = frame.pointer, rate = frame.still ? 1 : 0.08;
        tilt += ((ptr.active ? rest + (ptr.y / ctx.height - 0.5) * 0.9 : rest) - tilt) * rate;
        turn += ((ptr.active ? ptr.x / ctx.width - 0.5 : 0) - turn) * rate;
        ink.begin();
        lines.draw(frame, (gl) => {
          gl.uniform1f(lines.program.u.uTurn, start + frame.time * 0.3 + turn);
          gl.uniform1f(lines.program.u.uTilt, tilt);
        });
        ink.end(frame);
      },
      dispose() {
        ink.dispose();
        lines.dispose();
      },
    };
  },
};

// ── Streamlines ───────────────────────────────────────────────────────────────
// Evenly spaced flow lines (Jobard and Lefer), traced once, with open ground between the streams.
// Light travels slowly along some of them as short comets.

function traceStreamlines(W: number, H: number, seed: number, scale: number, detail: number) {
  const random = rng(seed), { fbm } = createNoise(seed), { fbm: area } = createNoise(seed + 7919);
  // The seed sets the flow's size and how much it winds, how far apart its lines run and how much ground it covers.
  const fs = (0.0007 + random() * 0.0026) / scale, octaves = 1 + Math.floor(random() * 3), twist = 1.4 + random() * 1.6;
  const sep = (16 + random() * 12) / detail, cover = 0.35 + random() * 0.4, as = 0.0011 + random() * 0.0016;
  const cell = sep, gw = Math.ceil(W / cell), gh = Math.ceil(H / cell);
  const grid: number[][] = Array.from({ length: gw * gh }, () => []);
  const angle = (x: number, y: number) => fbm(x * fs, y * fs, octaves) * Math.PI * twist;
  // Where the streams run: a broad noise field, cut so that only `cover` of the art carries lines.
  const level = (() => {
    const samples: number[] = [];
    for (let j = 0; j < 24; j++) for (let i = 0; i < 40; i++) samples.push(area((i / 40) * W * as, (j / 24) * H * as, 2));
    return samples.sort((a, b) => a - b)[Math.floor((1 - cover) * samples.length)];
  })();
  const inside = (x: number, y: number) => area(x * as, y * as, 2) > level;
  const free = (x: number, y: number, d: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H || !inside(x, y)) return false;
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    for (let j = Math.max(0, gy - 1); j <= Math.min(gh - 1, gy + 1); j++)
      for (let i = Math.max(0, gx - 1); i <= Math.min(gw - 1, gx + 1); i++) {
        const c = grid[j * gw + i];
        for (let k = 0; k < c.length; k += 2) if ((c[k] - x) ** 2 + (c[k + 1] - y) ** 2 < d * d) return false;
      }
    return true;
  };
  const trace = (x0: number, y0: number) => {
    const line: [number, number][] = [[x0, y0]];
    for (const dir of [1, -1]) {
      let x = x0, y = y0;
      for (let s = 0; s < 600; s++) {
        const a = angle(x, y);
        x += Math.cos(a) * 2 * dir;
        y += Math.sin(a) * 2 * dir;
        if (!free(x, y, sep * 0.5)) break;
        if (dir > 0) line.push([x, y]);
        else line.unshift([x, y]);
      }
    }
    return line;
  };
  const lines: [number, number][][] = [], queue: [number, number][][] = [];
  const commit = (line: [number, number][]) => {
    lines.push(line);
    queue.push(line);
    for (const [x, y] of line) grid[Math.floor(y / cell) * gw + Math.floor(x / cell)]?.push(x, y);
  };
  // Start a stream in each open patch: the queue only grows lines next to ones already drawn.
  const starts = Array.from({ length: 160 }, () => [W * random(), H * random()]);
  const grow = () => {
  while (queue.length) {
    const line = queue.shift()!;
    for (let k = 0; k < line.length; k += 4) {
      const [x, y] = line[k], [nx, ny] = line[Math.min(k + 1, line.length - 1)], a = Math.atan2(ny - y, nx - x);
      for (const side of [1, -1]) {
        const sx = x + Math.cos(a + (side * Math.PI) / 2) * sep, sy = y + Math.sin(a + (side * Math.PI) / 2) * sep;
        if (free(sx, sy, sep)) {
          const next = trace(sx, sy);
          if (next.length > 24) commit(next);
        }
      }
    }
  }
  };
  for (const [x, y] of starts)
    if (free(x, y, sep)) {
      const line = trace(x, y);
      if (line.length > 24) {
        commit(line);
        grow();
      }
    }
  return lines;
}

export const streamlines: Pattern = {
  id: 'streamlines',
  label: 'Streamlines',
  motion: 'Slow glints of light drift along some of the flow lines; lines near the pointer brighten.',
  stillAt: 3,
  settings: { scale: { label: 'Scale', min: 0.4, max: 2.5, step: 0.05 }, detail: { label: 'Density', min: 0.5, max: 2.5, step: 0.05 } },
  create(ctx) {
    const traced = traceStreamlines(ctx.width, ctx.height, ctx.seed, ctx.settings.scale, ctx.settings.detail);
    const ink = createInk(ctx);
    const lines = createLines(ctx, {
      // value: the line's point count, which sets its weight and its comet's speed
      segments: polylineSegments(traced.map((points) => ({ points, value: points.length }))),
      extra: HASH,
      style: `
float comet(vec4 data, float along) {
  // only some lines carry light, and it drifts: a slow glint rather than traffic
  float n = data.w; if (n < 30.0 || hash(data.x + 3.0) > 0.45) return 0.0;
  float head = fract(hash(data.x) + uTime * (0.035 + hash(data.x + 7.0) * 0.03) * 300.0 / n);
  float behind = head - along; behind += behind < 0.0 ? 1.0 : 0.0;
  return 1.0 - smoothstep(0.0, 10.0 / n, behind);
}
float lineWidth(vec4 data, float depth) { return mix(min(1.4, 0.5 + data.w / 230.0), 1.7, comet(data, (data.y + data.z) * 0.5)); }
float lineAlpha(vec4 data, float depth, float along, float across, vec2 pos) {
  float base = 0.4 + min(0.4, data.w / 500.0);
  base += uPointer.z * 0.35 * exp(-dot(pos - uPointer.xy, pos - uPointer.xy) / 9000.0);
  return max(min(base, 0.9), 0.95 * comet(data, mix(data.y, data.z, along)));
}`,
    });
    return {
      draw(frame) {
        ink.begin();
        lines.draw(frame);
        ink.end(frame);
      },
      dispose() {
        ink.dispose();
        lines.dispose();
      },
    };
  },
};

// ── Cracks ────────────────────────────────────────────────────────────────────
// Substrate-style cracks: straight lines that grow, branch at right angles and stop where they meet another.
// The growth is simulated once on the CPU; each crack keeps the moments it started and stopped,
// so the shader can draw any moment of the growth without simulating again.

function growCracks(W: number, H: number, seed: number, amount: number) {
  const random = rng(seed);
  const w = Math.ceil(W), h = Math.ceil(H);
  const grid = new Float32Array(w * h).fill(10001);
  const filled: number[] = [];
  for (let k = 0; k < 16; k++) {
    const i = Math.floor(random() * w * h);
    grid[i] = Math.floor(random() * 360);
    filled.push(i);
  }
  type Crack = { x0: number; y0: number; x: number; y: number; a: number; born: number };
  const active: Crack[] = [], finished: (Crack & { died: number })[] = [];
  const most = Math.round((140 + Math.floor(random() * 80)) * amount);
  let total = 0, tick = 0;
  const spawn = () => {
    for (let t = 0; t < 50; t++) {
      const i = filled[Math.floor(random() * filled.length)], x = i % w, y = Math.floor(i / w), a = grid[i];
      if (a < 10000) {
        const na = a + (random() < 0.5 ? 90 : -90) + (random() * 4 - 2);
        const sx = x + 0.61 * Math.cos((na * Math.PI) / 180), sy = y + 0.61 * Math.sin((na * Math.PI) / 180);
        active.push({ x0: sx, y0: sy, x: sx, y: sy, a: na, born: tick });
        total++;
        return;
      }
    }
  };
  for (let k = 0; k < 3; k++) spawn();
  while (active.length && tick < 200_000) {
    tick++;
    for (let c = active.length - 1; c >= 0; c--) {
      const k = active[c], rad = (k.a * Math.PI) / 180;
      k.x += 0.42 * Math.cos(rad);
      k.y += 0.42 * Math.sin(rad);
      const cx = Math.floor(k.x + (random() - 0.5) * 0.66), cy = Math.floor(k.y + (random() - 0.5) * 0.66);
      let done = cx < 0 || cy < 0 || cx >= w || cy >= h;
      if (!done) {
        const g = grid[cy * w + cx];
        if (g > 10000 || Math.abs(g - k.a) < 5) {
          if (g > 10000) filled.push(cy * w + cx);
          grid[cy * w + cx] = k.a;
        } else if (Math.abs(g - k.a) > 2) done = true;
      }
      if (done) {
        active.splice(c, 1);
        finished.push({ ...k, died: tick });
        if (total < most) {
          spawn();
          spawn();
        }
      }
    }
  }
  return { cracks: finished, ticks: tick };
}

export const cracks: Pattern = {
  id: 'cracks',
  label: 'Cracks',
  motion: 'Cracks grow across the surface and branch until it settles; the pointer lights the cracks near it.',
  grows: true,
  stillAt: 8,
  settings: { scale: { label: 'Sand', min: 0, max: 2.5, step: 0.05 }, detail: { label: 'Cracks', min: 0.3, max: 2, step: 0.05 } },
  create(ctx) {
    const { cracks: grown, ticks } = growCracks(ctx.width, ctx.height, ctx.seed, ctx.settings.detail);
    const segments = new Float32Array(grown.length * 12);
    // data: born and died as fractions of the whole growth, and a random number for the sand's spread
    const random = rng(ctx.seed + 3);
    grown.forEach((k, i) => segments.set([k.x0, k.y0, 0, 0, k.x, k.y, 0, 0, k.born / ticks, k.died / ticks, random(), 0], i * 12));
    const reveal = `uniform float uGrowth;
float grown(vec4 data) { return clamp((uGrowth - data.x) / max(data.y - data.x, 1e-5), 0.0, 1.0); }`;
    const place = `vec3 place(vec4 p) { return vec3(p.xy, 0.0); }`;
    const ink = createInk(ctx);
    // the crack itself
    const lines = createLines(ctx, {
      segments,
      extra: reveal,
      style: `
float lineWidth(vec4 data, float depth) { return 1.0; }
float lineAlpha(vec4 data, float depth, float along, float across, vec2 pos) {
  float lit = uPointer.z * exp(-dot(pos - uPointer.xy, pos - uPointer.xy) / 6000.0);
  return step(along, grown(data)) * (0.85 + 0.15 * lit);
}`,
    });
    // sand: a soft wash on one side of each crack, fading away from it
    const sand = createLines(ctx, {
      segments,
      extra: reveal,
      place,
      style: `
float lineWidth(vec4 data, float depth) { return (8.0 + 28.0 * data.z) * uSize; }
float lineAlpha(vec4 data, float depth, float along, float across, vec2 pos) {
  float lit = uPointer.z * exp(-dot(pos - uPointer.xy, pos - uPointer.xy) / 6000.0);
  return step(along, grown(data)) * step(0.0, across) * pow(1.0 - across, 3.0) * (0.11 + 0.12 * lit);
}`,
    });
    return {
      draw(frame) {
        const growth = ease(Math.min(1, frame.time / 7));
        ink.begin();
        for (const l of [sand, lines]) l.draw(frame, (gl) => gl.uniform1f(l.program.u.uGrowth, growth));
        ink.end(frame);
      },
      dispose() {
        ink.dispose();
        lines.dispose();
        sand.dispose();
      },
    };
  },
};
