import { COMMON_GLSL, FRAGMENT_GLSL, fieldPattern, rng, setCommon, type Pattern } from '../core';
import { attributes, createProgram } from '../gl';
import { createNoise } from '../noise';

// ── Cells ─────────────────────────────────────────────────────────────────────
// A Voronoi field worked out per pixel: each pixel finds its cell and its distance to the cell's border,
// so outlines and fills are exact at any size, and the cells can breathe without rebuilding any geometry.

export const cells: Pattern = {
  id: 'cells',
  label: 'Cells',
  motion: 'Cells fill and empty as a slow tide passes over them; cells near the pointer fill.',
  stillAt: 0,
  settings: { scale: { label: 'Cell size', min: 0.6, max: 2.2, step: 0.05 }, detail: { label: 'Fill', min: 0, max: 2, step: 0.05 } },
  create: fieldPattern(`
  float S = 26.0 * uSize;
  vec2 g = p / S, n = floor(g), f = fract(g);
  vec2 mg, mr; float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = vec2(i, j), r = c + jitter(n + c) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = c; }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 c = mg + vec2(i, j), r = c + jitter(n + c) - f;
    if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  float edge = md * S;                       // art units to the cell's border
  vec2 center = (n + mg + jitter(n + mg)) * S;
  float gap = 2.6;
  float outline = stroke(abs(edge - gap), 0.9) * 0.75;
  float v = snoise(vec3(center * 0.004 + uSeed, uTime * 0.12));
  v += uPointer.z * max(0.0, 1.0 - distance(uPointer.xy, center) / 120.0) * 0.8;
  float t = 0.7 - 0.5 * uDetail;
  float fill = v > t ? 0.16 + floor(clamp((v - t) / max(1.0 - t, 0.3), 0.0, 0.999) * 6.0) / 6.0 * 0.42 : 0.0;
  fill *= clamp((edge - gap) * uScale + 0.5, 0.0, 1.0);
  o = paint(max(outline, fill));`, `
vec2 jitter(vec2 c) {
  vec2 h = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3))) + uSeed) * 43758.5453);
  // kept near the middle of each grid square, so cells come out even, like relaxed Voronoi
  return 0.5 + 0.36 * sin(h * 6.2831853);
}`),
};

// ── Isometric cells ───────────────────────────────────────────────────────────
// Hexagonal prisms in isometric view. The view never changes, so drawing them back to front is always right:
// no depth buffer, and one instanced call draws them all. Heights ride a slow wave.

export const isoCells: Pattern = {
  id: 'iso-cells',
  label: 'Isometric cells',
  motion: 'A slow wave lifts the columns in turn; columns near the pointer rise.',
  stillAt: 0,
  settings: { scale: { label: 'Column size', min: 0.6, max: 2, step: 0.05 }, detail: { label: 'Height', min: 0, max: 2.5, step: 0.05 } },
  create(ctx) {
    const { gl } = ctx;
    const { fbm } = createNoise(ctx.seed);
    const random = rng(ctx.seed);
    // The seed picks the land: its scale, and whether it rolls, steps in terraces, rises in ridges or breaks into islands.
    const freq = 0.0016 + random() * 0.0032, kind = Math.floor(random() * 4), levels = 2 + Math.floor(random() * 3), column = 14 + random() * 12;
    const land = (v: number) => {
      if (kind === 1) return Math.round((v + 0.5) * levels) / levels - 0.5;
      if (kind === 2) return 0.45 - Math.abs(v) * 2.2;
      if (kind === 3) return v > 0.05 ? v * 1.8 : -0.6;
      return v;
    };
    const size = 520, R = column * ctx.settings.scale;
    const columns: number[][] = [];
    for (let row = 0; row * R * 1.5 < size; row++)
      for (let col = 0; col * R * Math.sqrt(3) < size; col++) {
        const x = col * R * Math.sqrt(3) + (row % 2) * R * Math.sqrt(3) * 0.5, y = row * R * 1.5;
        columns.push([x, y, fbm(x * freq, y * freq)]);
      }
    // Stretch the terrain to its full range first, so every seed's land reads as clearly as any other's.
    const zs = columns.map((c) => c[2]), lo = Math.min(...zs), hi = Math.max(...zs);
    for (const c of columns) c[2] = land((c[2] - lo) / (hi - lo || 1) - 0.5);
    columns.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    // One prism: six sides, then the top. Each vertex: corner index, up (0 or 1), along the face (0 or 1), part (0 side, 1 top).
    const mesh: number[] = [];
    for (let k = 0; k < 6; k++) {
      const quad = [[k, 0, 0], [k + 1, 0, 1], [k + 1, 1, 1], [k, 0, 0], [k + 1, 1, 1], [k, 1, 0]];
      for (const [c, up, along] of quad) mesh.push(c % 6, up, along, 0, k);
    }
    for (let k = 0; k < 6; k++) for (const c of [-1, k, k + 1]) mesh.push(c === -1 ? -1 : c % 6, 1, c === -1 ? 1 : 0, 1, k);
    const p = createProgram(gl, `#version 300 es
precision highp float;
${COMMON_GLSL}
in vec4 aVertex; in float aFace; in vec3 aColumn;
out float vShade; out vec2 vEdge;
// The whole board fits its art, centered: it spans 894 wide and about 700 tall, columns included.
float fitIso() { return min(uArt.x / 894.0, uArt.y / 700.0) * 0.96; }
vec2 iso(vec3 q) { return uArt * 0.5 + fitIso() * vec2((q.x - q.y) * 0.86, (q.x + q.y) * 0.5 - q.z - 175.0); }
void main() {
  float height = max(3.0, ((aColumn.z + 0.6) * 130.0 + sin(uTime * 1.2 - (aColumn.x + aColumn.y) * 0.012) * 16.0) * uDetail);
  height += uPointer.z * 46.0 * exp(-dot(iso(vec3(aColumn.xy, height * 0.5)) - uPointer.xy, iso(vec3(aColumn.xy, height * 0.5)) - uPointer.xy) / 7000.0);
  float r = ${(R * 0.84).toFixed(3)};
  vec2 corner = aVertex.x < 0.0 ? vec2(0.0) : r * vec2(cos(aVertex.x * 1.0471976 + 0.5235988), sin(aVertex.x * 1.0471976 + 0.5235988));
  vec2 art = iso(vec3(aColumn.xy + corner, aVertex.y * height));
  float mid = (aFace + 0.5) * 1.0471976 + 0.5235988;
  vec2 normal = vec2(cos(mid), sin(mid));
  if (aVertex.w < 0.5 && normal.x + normal.y <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vShade = aVertex.w > 0.5 ? 0.08 + 0.03 * floor(min(height / 18.0, 7.0)) : (normal.x > normal.y ? 0.2 : 0.1);
  vEdge = aVertex.w > 0.5 ? vec2(aVertex.z * 0.5, 0.5) : vec2(aVertex.z, aVertex.y);
  gl_Position = vec4(art.x / uArt.x * 2.0 - 1.0, 1.0 - art.y / uArt.y * 2.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
in float vShade; in vec2 vEdge;
out vec4 o;
void main() {
  // distance to the face's outline, in device pixels
  vec2 e = min(vEdge, 1.0 - vEdge) / max(fwidth(vEdge), vec2(1e-5));
  float edge = min(e.x, e.y);
  float w = 0.8 * uWeight * uScale;
  float line = clamp(w * 0.5 + 0.5 - edge, 0.0, 1.0) * min(1.0, w);
  o = finish(mix(mix(uBg, uInk, min(1.0, vShade * uAmount)), uInk, min(1.0, 0.8 * uGain * uAmount) * line));
}`);
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    attributes(gl, p, new Float32Array(mesh), [['aVertex', 4], ['aFace', 1]]);
    attributes(gl, p, new Float32Array(columns.flat()), [['aColumn', 3]], 1);
    gl.bindVertexArray(null);
    return {
      draw(frame) {
        ctx.bindOutput();
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(ctx.palette.bg.slice(i, i + 2), 16) / 255);
        gl.clearColor(r, g, b, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(p.program);
        setCommon(gl, p, ctx, frame);
        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 5, columns.length);
        gl.bindVertexArray(null);
      },
      dispose() {
        gl.deleteProgram(p.program);
        gl.deleteVertexArray(vao);
      },
    };
  },
};
