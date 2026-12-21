import { FRAGMENT_GLSL, setCommon, type Frame, type PatternContext } from './core';
import { createProgram, createTarget, deleteTarget, fullscreenTriangle, FULLSCREEN_VERT, type Target } from './gl';

/**
 * Density: points and hairlines add up in a float layer, then one pass maps the sum to ink.
 * This is how a long exposure looks: where a curve passes often, the ink builds up and saturates softly.
 * `exposure` sets how fast it saturates; each pattern tunes it once.
 */
export function createDensity(ctx: PatternContext) {
  const { gl } = ctx;
  const w = Math.round(ctx.width * ctx.scale), h = Math.round(ctx.height * ctx.scale);
  // Float layers blend on every WebGL2 browser with EXT_color_buffer_float; without it, an 8-bit layer still works, just with less range.
  const float = !!gl.getExtension('EXT_color_buffer_float');
  const layer: Target = createTarget(gl, w, h, float ? 'rgba16f' : 'rgba8');
  const composite = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
uniform sampler2D uLayer;
uniform float uExposure; uniform float uCurve;
out vec4 o;
void main() {
  float sum = texture(uLayer, gl_FragCoord.xy / vec2(textureSize(uLayer, 0))).r;
  o = paint(1.0 - exp(-pow(sum * uExposure, uCurve)));
}`);
  const vao = fullscreenTriangle(gl, composite);
  return {
    /** Device pixels per art unit squared: density patterns divide by it so a sharper screen shows the same picture. */
    pixelArea: ctx.scale * ctx.scale,
    begin() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
    },
    /** `curve` below 1 compresses bright areas, for points whose density spans a wide range. */
    end(frame: Frame, exposure: number, curve = 1) {
      gl.disable(gl.BLEND);
      ctx.bindOutput();
      gl.useProgram(composite.program);
      setCommon(gl, composite, ctx, frame);
      gl.uniform1f(composite.u.uExposure, exposure);
      gl.uniform1f(composite.u.uCurve, curve);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layer.texture);
      gl.uniform1i(composite.u.uLayer, 0);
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
