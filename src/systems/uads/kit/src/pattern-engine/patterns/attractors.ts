import { COMMON_GLSL, rng, setCommon, type Frame, type Pattern, type PatternContext } from '../core';
import { createDensity } from '../density';
import { attributes, createProgram, type Program } from '../gl';

// Long-exposure patterns: many points or hairlines add up in the density layer.

function densityPattern(ctx: PatternContext, vert: string, count: number, primitive: 'points' | 'lines', vertexData: Float32Array, layout: [string, number][]) {
  const { gl } = ctx;
  const density = createDensity(ctx);
  const p = createProgram(gl, `#version 300 es
precision highp float;
${COMMON_GLSL}
${vert}`, `#version 300 es
precision highp float;
in float vWeight;
out vec4 o;
void main() { o = vec4(vWeight, 0.0, 0.0, 1.0); }`);
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  attributes(gl, p, vertexData, layout);
  gl.bindVertexArray(null);
  return {
    p,
    draw(frame: Frame, exposure: number, set: (p: Program) => void, curve = 1) {
      density.begin();
      gl.useProgram(p.program);
      setCommon(gl, p, ctx, frame);
      gl.uniform1f(p.u.uPixelArea, density.pixelArea);
      set(p);
      gl.bindVertexArray(vao);
      gl.drawArrays(primitive === 'points' ? gl.POINTS : gl.LINE_STRIP, 0, count);
      gl.bindVertexArray(null);
      // Small canvases pack more of the curve into each pixel, so they expose less to keep the same tones.
      density.end(frame, exposure * Math.min(1, ctx.scale), curve);
    },
    dispose() {
      density.dispose();
      gl.deleteProgram(p.program);
      gl.deleteVertexArray(vao);
    },
  };
}

/** Eases toward a target each frame, so the pointer steers smoothly. */
function follower(rest: number, rate = 0.08) {
  let value = rest;
  return (target: number, still: boolean) => (value = still ? target : value + (target - value) * rate);
}

// ── Strange attractor (Clifford) ──────────────────────────────────────────────
// Every vertex starts at its own random point and iterates the map in the vertex shader, landing on the attractor.
// The parameters drift slowly, so the whole figure breathes and reshapes without a single byte leaving the CPU.

const RICH_GRID = 32;
function isRich(a: number, b: number, c: number, d: number) {
  let x = 0.1, y = 0.2, unique = 0;
  const seen = new Uint8Array(RICH_GRID * RICH_GRID);
  for (let i = 0; i < 2500; i++) {
    [x, y] = [Math.sin(a * y) + c * Math.cos(a * x), Math.sin(b * x) + d * Math.cos(b * y)];
    if (i < 100) continue;
    const gx = Math.floor(((x + 3) / 6) * RICH_GRID), gy = Math.floor(((y + 3) / 6) * RICH_GRID);
    if (gx >= 0 && gx < RICH_GRID && gy >= 0 && gy < RICH_GRID && !seen[gy * RICH_GRID + gx]) {
      seen[gy * RICH_GRID + gx] = 1;
      if (++unique >= 120) return true;
    }
  }
  return false;
}

function cliffordParams(seed: number): [number, number, number, number] {
  const random = rng(seed);
  for (let attempt = 0; attempt < 200; attempt++) {
    const q = [0, 0, 0, 0].map(() => random() * 4 - 2) as [number, number, number, number];
    // Rich at the drift's extremes too, so motion never collapses the figure into a loop.
    if (isRich(...q) && isRich(q[0] + 0.05, q[1] - 0.05, q[2], q[3]) && isRich(q[0] - 0.05, q[1] + 0.05, q[2], q[3])) return q;
  }
  return [-1.7, 1.3, -0.1, -1.2];
}

function cliffordBounds([a, b, c, d]: number[]) {
  let x = 0.1, y = 0.2, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < 20000; i++) {
    [x, y] = [Math.sin(a * y) + c * Math.cos(a * x), Math.sin(b * x) + d * Math.cos(b * y)];
    if (i < 100) continue;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return [minX, minY, maxX, maxY];
}

export const attractor: Pattern = {
  id: 'attractor',
  label: 'Strange attractor',
  motion: 'The figure slowly breathes and reshapes as its equation drifts; the pointer bends it.',
  stillAt: 0,
  settings: { scale: { label: 'Size', min: 0.5, max: 1.15, step: 0.05 }, detail: { label: 'Exposure', min: 0.3, max: 2.5, step: 0.05 } },
  create(ctx) {
    const params = cliffordParams(ctx.seed), bounds = cliffordBounds(params);
    // enough points for a smooth exposure; each iterates 30 times, so the cost stays small on phone GPUs
    const count = 200_000;
    const index = new Float32Array(count).map((_, i) => i);
    const lens = follower(0);
    const lensY = follower(0);
    const d = densityPattern(ctx, `
uniform vec4 uParams; uniform vec4 uBounds; uniform float uPixelArea;
in float aIndex;
out float vWeight;
// PCG hash: an even spread of start points, with no repeats across hundreds of thousands of vertices.
float hash(uint n) { n = n * 747796405u + 2891336453u + uint(uSeed) * 2654435769u; n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u; return float((n >> 22u) ^ n) / 4294967295.0; }
void main() {
  vec2 q = vec2(hash(uint(aIndex) * 2u), hash(uint(aIndex) * 2u + 1u)) * 4.0 - 2.0;
  float a = uParams.x, b = uParams.y, c = uParams.z, d = uParams.w;
  for (int i = 0; i < 30; i++) q = vec2(sin(a * q.y) + c * cos(a * q.x), sin(b * q.x) + d * cos(b * q.y));
  vec2 size = uBounds.zw - uBounds.xy;
  float fit = min(uArt.x * 0.86 / size.x, uArt.y * 0.86 / size.y) * uSize;
  vec2 art = uArt * 0.5 + (q - (uBounds.xy + uBounds.zw) * 0.5) * fit;
  gl_Position = vec4(art.x / uArt.x * 2.0 - 1.0, 1.0 - art.y / uArt.y * 2.0, 0.0, 1.0);
  gl_PointSize = 1.0;
  // smaller pixels catch fewer points each, so each counts for more
  vWeight = uPixelArea;
}`, count, 'points', index, [['aIndex', 1]]);
    return {
      draw(frame) {
        const t = frame.time, ptr = frame.pointer;
        const px = lens(ptr.active ? (ptr.x / ctx.width - 0.5) * 0.12 : 0, frame.still);
        const py = lensY(ptr.active ? (ptr.y / ctx.height - 0.5) * 0.12 : 0, frame.still);
        const [a, b, c, dd] = params;
        d.draw(frame, ((0.5 * ctx.width * ctx.height) / count) * ctx.settings.detail, (p) => {
          ctx.gl.uniform4f(p.u.uParams, a + 0.045 * Math.sin(t * 0.11) + px, b - 0.045 * Math.sin(t * 0.11 + 1.3) + py, c, dd);
          ctx.gl.uniform4f(p.u.uBounds, bounds[0], bounds[1], bounds[2], bounds[3]);
        }, 0.55);
      },
      dispose: d.dispose,
    };
  },
};

// ── 3D attractor (Aizawa) ─────────────────────────────────────────────────────
// One long curve, computed once, turned in 3D by the vertex shader. Nearer parts of the curve hold more ink.

export const attractor3d: Pattern = {
  id: 'attractor-3d',
  label: '3D attractor',
  motion: 'The curve turns slowly in space; the pointer tilts and turns it.',
  stillAt: 0,
  settings: { scale: { label: 'Size', min: 0.5, max: 1.3, step: 0.05 }, detail: { label: 'Exposure', min: 0.3, max: 2.5, step: 0.05 } },
  create(ctx) {
    const random = rng(ctx.seed);
    const a = 0.95, b = 0.7, c = 0.6 + random() * 0.05, dd = 3.5, e = 0.25, f = 0.1;
    let x = 0.1, y = 0, z = 0;
    const count = 60_000, points = new Float32Array(count * 3);
    for (let i = 0; i < count + 500; i++) {
      const dx = (z - b) * x - dd * y, dy = dd * x + (z - b) * y, dz = c + a * z - z ** 3 / 3 - (x * x + y * y) * (1 + e * z) + f * z * x ** 3;
      x += dx * 0.008; y += dy * 0.008; z += dz * 0.008;
      if (i >= 500) points.set([x, z - 0.6, y], (i - 500) * 3);
    }
    // The farthest point from the center, so every angle and tilt fits inside the art.
    let reach = 0;
    for (let i = 0; i < count * 3; i += 3) reach = Math.max(reach, Math.hypot(points[i], points[i + 1], points[i + 2]));
    const fit = 0.42 / (reach * 1.12);
    const turn = follower(0), tilt = follower(0.35);
    const start = ctx.seed % 7;
    const d = densityPattern(ctx, `
uniform float uAngle; uniform float uTilt; uniform float uPixelArea; uniform float uFit;
in vec3 aPoint;
out float vWeight;
void main() {
  float ca = cos(uAngle), sa = sin(uAngle), ct = cos(uTilt), st = sin(uTilt);
  vec3 q = vec3(aPoint.x * ca - aPoint.z * sa, aPoint.y, aPoint.x * sa + aPoint.z * ca);
  q = vec3(q.x, q.y * ct - q.z * st, q.y * st + q.z * ct);
  float persp = 4.0 / (4.0 - q.z);
  vec2 art = uArt * 0.5 + vec2(q.x, -q.y) * persp * uFit * uSize * min(uArt.x, uArt.y);
  gl_Position = vec4(art.x / uArt.x * 2.0 - 1.0, 1.0 - art.y / uArt.y * 2.0, 0.0, 1.0);
  float depth = clamp((q.z + 1.6) / 3.2, 0.0, 1.0);
  vWeight = 0.08 + 0.92 * depth * depth;
}`, count, 'lines', points, [['aPoint', 3]]);
    return {
      draw(frame) {
        const ptr = frame.pointer;
        const angle = start + frame.time * 0.35 + turn(ptr.active ? (ptr.x / ctx.width - 0.5) * 1.2 : 0, frame.still);
        const t = tilt(ptr.active ? 0.35 + (ptr.y / ctx.height - 0.5) * 0.8 : 0.35, frame.still);
        d.draw(frame, 0.3 * ctx.settings.detail, (p) => {
          ctx.gl.uniform1f(p.u.uAngle, angle);
          ctx.gl.uniform1f(p.u.uTilt, t);
          ctx.gl.uniform1f(p.u.uFit, fit);
        });
      },
      dispose: d.dispose,
    };
  },
};

// ── Harmonograph ──────────────────────────────────────────────────────────────
// Two damped pendulums per axis, one long line. Each vertex works out its own position from its moment in time,
// so the phases can drift every frame and the drawing slowly turns over itself.

export const harmonograph: Pattern = {
  id: 'harmonograph',
  label: 'Harmonograph',
  motion: 'The pendulums slowly fall out of phase, so the drawing turns over itself; the pointer detunes them.',
  stillAt: 0,
  settings: { scale: { label: 'Size', min: 0.5, max: 1.3, step: 0.05 }, detail: { label: 'Length', min: 0.4, max: 2.5, step: 0.05 } },
  create(ctx) {
    const random = rng(ctx.seed);
    // detail sets how slowly the pendulums settle, so how long the drawing runs before it fades
    const pendulum = () => [0.5 + random() * 0.5, [2, 3, 4, 3.01, 2.99, 1.98, 4.02][Math.floor(random() * 7)] + (random() - 0.5) * 0.02, random() * Math.PI * 2, (0.0006 + random() * 0.0012) / ctx.settings.detail];
    const pendulums = [pendulum(), pendulum(), pendulum(), pendulum()];
    const count = 65_000;
    const moments = new Float32Array(count).map((_, i) => i * 0.02);
    const detune = follower(0, 0.05);
    const d = densityPattern(ctx, `
uniform vec4 uP[4]; uniform float uPhase; uniform float uDetune; uniform float uPixelArea;
in float aT;
out float vWeight;
float swing(vec4 q, float t, float phase) { return q.x * sin(t * (q.y + uDetune) + q.z + phase) * exp(-q.w * t); }
void main() {
  vec2 c = uArt * 0.5, s = vec2(uArt.y * 0.62, uArt.y * 0.36) * uSize;
  vec2 art = c + s * vec2(swing(uP[0], aT, uPhase) + swing(uP[1], aT, 0.0), swing(uP[2], aT, 0.0) + swing(uP[3], aT, -uPhase * 0.6));
  gl_Position = vec4(art.x / uArt.x * 2.0 - 1.0, 1.0 - art.y / uArt.y * 2.0, 0.0, 1.0);
  vWeight = 1.0;
}`, count, 'lines', moments, [['aT', 1]]);
    return {
      draw(frame) {
        const ptr = frame.pointer;
        const k = detune(ptr.active ? (ptr.x / ctx.width - 0.5) * 0.01 : 0, frame.still);
        d.draw(frame, 0.22, (p) => {
          ctx.gl.uniform4fv(p.u['uP[0]'], pendulums.flat());
          ctx.gl.uniform1f(p.u.uPhase, frame.time * 0.06);
          ctx.gl.uniform1f(p.u.uDetune, k);
        });
      },
      dispose: d.dispose,
    };
  },
};
