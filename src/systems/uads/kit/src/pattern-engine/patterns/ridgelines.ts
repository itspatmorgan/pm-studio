import { FRAGMENT_GLSL, rng, setCommon, type Pattern } from '../core';
import { createProgram, fullscreenTriangle, FULLSCREEN_VERT, textureParams } from '../gl';
import { createNoise } from '../noise';

const SAMPLES = 241;

/**
 * Ridgelines: stacked mountain profiles that drift toward the viewer. Each profile is computed once on the CPU
 * into a row of a small texture; every pixel then finds the nearest ridge in front of it, so nearer ridges hide farther ones.
 */
export const ridgelines: Pattern = {
  id: 'ridgelines',
  label: 'Ridgelines',
  motion: 'Ridges roll forward like a slow flight over land; the pointer presses the land down.',
  stillAt: 0,
  settings: { scale: { label: 'Height', min: 0.3, max: 2.2, step: 0.05 }, detail: { label: 'Lines', min: 0.5, max: 1.6, step: 0.05 } },
  create(ctx) {
    const { gl } = ctx;
    const LINES = Math.round(48 * ctx.settings.detail), ROWS = LINES + 16, height = 14 * ctx.settings.scale;
    const { fbm } = createNoise(ctx.seed), random = rng(ctx.seed);
    const W = ctx.width, H = ctx.height, stepX = W / (SAMPLES - 1);
    const cx = W * (0.4 + random() * 0.2), spread = W * 0.22;
    const profile = (k: number) => {
      const ys = new Float32Array(SAMPLES);
      for (let i = 0; i < SAMPLES; i++) {
        const x = i * stepX, envelope = Math.exp(-((x - cx) ** 2) / (2 * spread * spread));
        ys[i] = envelope * Math.max(0, fbm(x * 0.006, k * 0.19, 4) + 0.35) ** 1.6 * height + Math.abs(fbm(x * 0.03, k * 0.5, 2)) * 0.8;
      }
      return ys;
    };
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SAMPLES, ROWS, 0, gl.RED, gl.FLOAT, null);
    textureParams(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
    const have = new Set<number>();
    const ensure = (k: number) => {
      if (have.has(k)) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, ((k % ROWS) + ROWS) % ROWS, SAMPLES, 1, gl.RED, gl.FLOAT, profile(k));
      have.add(k);
      have.delete(k - ROWS);
    };
    const p = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
uniform sampler2D uProfiles; uniform float uK0; uniform float uFrac; uniform float uTop; uniform float uGap;
out vec4 o;
void main() {
  vec2 p = artCoord();
  float press = uPointer.z * exp(-pow(distance(p, uPointer.xy) / 120.0, 2.0));
  float a = 0.0;
  for (int i = ${LINES - 1}; i >= 0; i--) {
    float k = uK0 + float(${LINES} - i);
    float base = uTop + (float(i) + uFrac) * uGap;
    float row = (mod(k, ${ROWS}.0) + 0.5) / ${ROWS}.0;
    float ridge = base - texture(uProfiles, vec2(p.x / uArt.x, row)).r * (1.0 - 0.6 * press) * uGap;
    float line = stroke(abs(p.y - ridge), 1.1);
    if (line > 0.0) { a = line * 0.85 * (i == 0 ? uFrac : 1.0); break; }
    if (p.y > ridge && p.y < base + 2.0) break;
  }
  o = paint(a);
}`);
    const vao = fullscreenTriangle(gl, p);
    const top = H * 0.2, gap = (H * 0.95 - top) / LINES;
    return {
      draw(frame) {
        const shift = frame.time * 0.9, k0 = Math.floor(shift);
        for (let k = k0 + 1; k <= k0 + LINES; k++) ensure(k);
        ctx.bindOutput();
        gl.useProgram(p.program);
        setCommon(gl, p, ctx, frame);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(p.u.uProfiles, 0);
        gl.uniform1f(p.u.uK0, k0);
        gl.uniform1f(p.u.uFrac, shift - k0);
        gl.uniform1f(p.u.uTop, top);
        gl.uniform1f(p.u.uGap, gap);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      },
      dispose() {
        gl.deleteTexture(texture);
        gl.deleteProgram(p.program);
        gl.deleteVertexArray(vao);
      },
    };
  },
};
