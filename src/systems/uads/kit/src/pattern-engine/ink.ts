import { COMMON_GLSL, FRAGMENT_GLSL, setCommon, type Frame, type PatternContext } from './core';
import { attributes, createProgram, createTarget, deleteTarget, fullscreenTriangle, FULLSCREEN_VERT, type GL, type Target } from './gl';

/**
 * Ink: line and shape patterns draw coverage into one channel with MAX blending, then one pass lays the ink on the paper.
 * Overlaps take the darker mark instead of adding up, so joints never bead and crossings read like a pen plotter's.
 */
export function createInk(ctx: PatternContext) {
  const { gl } = ctx;
  const w = Math.round(ctx.width * ctx.scale), h = Math.round(ctx.height * ctx.scale);
  const layer: Target = createTarget(gl, w, h);
  const composite = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
uniform sampler2D uInkLayer;
out vec4 o;
void main() {
  float a = texture(uInkLayer, gl_FragCoord.xy / vec2(textureSize(uInkLayer, 0))).r;
  o = paint(a);
}`);
  const vao = fullscreenTriangle(gl, composite);
  return {
    begin() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
    },
    end(frame: Frame) {
      gl.disable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      ctx.bindOutput();
      gl.useProgram(composite.program);
      setCommon(gl, composite, ctx, frame);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layer.texture);
      gl.uniform1i(composite.u.uInkLayer, 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    dispose() {
      deleteTarget(gl, layer);
      gl.deleteProgram(composite.program);
      gl.deleteVertexArray(vao);
    },
  };
}

export interface LineOptions {
  /** One segment per instance: aA (vec4), aB (vec4), aData (vec4): 12 floats each. */
  segments: Float32Array;
  /** GLSL: `vec3 place(vec4 p)` returns art-space xy and a depth from a segment end; default passes xy through. */
  place?: string;
  /**
   * GLSL: `float lineWidth(vec4 data, float depth)` in art units, and
   * `float lineAlpha(vec4 data, float depth, float along, float across, vec2 pos)`:
   * along runs 0 to 1 from A to B, across -1 to 1 over the line's width, pos is in art space.
   */
  style: string;
  /** Extra uniforms or functions the snippets use. */
  extra?: string;
}

/** Thick, antialiased line segments drawn as instanced quads into an ink layer. */
export function createLines(ctx: PatternContext, opts: LineOptions) {
  const { gl } = ctx;
  const p = createProgram(gl, `#version 300 es
precision highp float;
${COMMON_GLSL}
${opts.extra ?? ''}
in vec2 aCorner;
in vec4 aA; in vec4 aB; in vec4 aData;
out float vAcross; out float vHalf; out float vAlong; out float vDepth; out vec4 vData; out vec2 vPos;
${opts.place ?? 'vec3 place(vec4 p) { return vec3(p.xy, 0.0); }'}
${opts.style}
void main() {
  vec3 A = place(aA), B = place(aB);
  vec2 a = A.xy * uScale, b = B.xy * uScale;
  float depth = mix(A.z, B.z, aCorner.x);
  float w = max(lineWidth(aData, depth) * uWeight * uScale, 1.0);
  float halfW = w * 0.5 + 1.0;
  vec2 d = b - a; float len = length(d);
  vec2 dir = len > 1e-4 ? d / len : vec2(1.0, 0.0), n = vec2(-dir.y, dir.x);
  vec2 pos = mix(a, b, aCorner.x) + dir * (aCorner.x * 2.0 - 1.0) * w * 0.5 + n * aCorner.y * halfW;
  vec2 res = uArt * uScale;
  gl_Position = vec4(pos.x / res.x * 2.0 - 1.0, 1.0 - pos.y / res.y * 2.0, 0.0, 1.0);
  vAcross = aCorner.y * halfW; vHalf = w * 0.5; vAlong = aCorner.x; vDepth = depth; vData = aData; vPos = pos / uScale;
}`, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
${opts.extra ?? ''}
in float vAcross; in float vHalf; in float vAlong; in float vDepth; in vec4 vData; in vec2 vPos;
out vec4 o;
${opts.style}
void main() {
  float cover = clamp(vHalf + 0.5 - abs(vAcross), 0.0, 1.0);
  float thin = min(1.0, lineWidth(vData, vDepth) * uWeight * uScale);
  float a = cover * thin * lineAlpha(vData, vDepth, vAlong, vAcross / max(vHalf, 1e-3), vPos);
  if (a <= 0.0) discard;
  o = vec4(a, 0.0, 0.0, a);
}`);
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  attributes(gl, p, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), [['aCorner', 2]]);
  attributes(gl, p, opts.segments, [['aA', 4], ['aB', 4], ['aData', 4]], 1);
  gl.bindVertexArray(null);
  const count = opts.segments.length / 12;
  return {
    program: p,
    draw(frame: Frame, set?: (gl: GL) => void) {
      gl.useProgram(p.program);
      setCommon(gl, p, ctx, frame);
      set?.(gl);
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteProgram(p.program);
      gl.deleteVertexArray(vao);
    },
  };
}

/** Packs polylines into segments: each segment carries its polyline's index, its position along it (0 to 1) and a value. */
export function polylineSegments(lines: { points: [number, number][]; value?: number }[]): Float32Array {
  const total = lines.reduce((n, l) => n + Math.max(0, l.points.length - 1), 0);
  const out = new Float32Array(total * 12);
  let k = 0;
  lines.forEach((line, index) => {
    const pts = line.points, last = pts.length - 1;
    for (let i = 0; i < last; i++) {
      out.set([pts[i][0], pts[i][1], 0, 0, pts[i + 1][0], pts[i + 1][1], 0, 0, index, i / last, (i + 1) / last, line.value ?? 1], k);
      k += 12;
    }
  });
  return out;
}
