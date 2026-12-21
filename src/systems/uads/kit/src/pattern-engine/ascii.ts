import { FRAGMENT_GLSL, setCommon, type Frame, type PatternContext } from './core';
import { createProgram, fullscreenTriangle, FULLSCREEN_VERT, textureParams, type GL } from './gl';

/** Characters from empty to full. */
export const ASCII_RAMP = ' .,:;-=+*#%@';
/** Line characters, by direction: horizontal, falling, vertical, rising. */
const LINES = '-\\|/';
export const ASCII_FONT = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';

export interface GlyphAtlas {
  texture: WebGLTexture;
  /** Cell size in art units. */
  cell: [number, number];
  count: number;
}

/** Draws the glyphs once into a texture, white on transparent, one cell each in a row. */
export function glyphAtlas(gl: GL, glyphs: string, cellHeight: number, scale: number): GlyphAtlas {
  const px = Math.max(8, Math.round(cellHeight * scale)), cw = Math.round(px * 0.6);
  const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(cw * glyphs.length, px) : Object.assign(document.createElement('canvas'), { width: cw * glyphs.length, height: px });
  const c = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  c.fillStyle = '#fff';
  c.font = `500 ${Math.round(px * 0.92)}px ${ASCII_FONT}`;
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  [...glyphs].forEach((ch, i) => c.fillText(ch, i * cw + cw / 2, px * 0.54));
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas as TexImageSource);
  textureParams(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
  return { texture, cell: [cw / scale, px / scale], count: glyphs.length };
}

/** GLSL for patterns that set their own type: `float glyph(float index, vec2 inCell)` reads the atlas. */
export const GLYPH_GLSL = `
uniform sampler2D uGlyphs; uniform vec2 uCell; uniform float uGlyphCount;
float glyph(float index, vec2 inCell) { return texture(uGlyphs, vec2((index + inCell.x) / uGlyphCount, inCell.y)).a; }
`;

export function bindGlyphs(gl: GL, u: Record<string, WebGLUniformLocation | null>, atlas: GlyphAtlas, unit = 1) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, atlas.texture);
  gl.uniform1i(u.uGlyphs, unit);
  gl.uniform2f(u.uCell, atlas.cell[0], atlas.cell[1]);
  gl.uniform1f(u.uGlyphCount, atlas.count);
  gl.activeTexture(gl.TEXTURE0);
}

/**
 * ASCII for any pattern: one pass reads the pattern's finished image and sets it in type.
 * Each cell takes nine tone samples. Tone picks a character from the ramp; where a cell holds one clear line,
 * a line character follows its direction instead, so contours and strokes stay legible.
 */
export function createAsciiPass(ctx: PatternContext, cellHeight = 14) {
  const { gl } = ctx;
  const atlas = glyphAtlas(gl, ASCII_RAMP + LINES, cellHeight, ctx.scale);
  const p = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
${GLYPH_GLSL}
uniform sampler2D uSource;
out vec4 o;
const float RAMP = ${ASCII_RAMP.length}.0;
float tone(vec2 art) {
  vec2 uv = vec2(art.x, uArt.y - art.y) / uArt;
  vec3 c = texture(uSource, uv).rgb, d = uInk - uBg;
  return clamp(dot(c - uBg, d) / dot(d, d), 0.0, 1.0);
}
void main() {
  vec2 p = artCoord();
  vec2 id = floor(p / uCell), o0 = id * uCell;
  float t[9]; float sum = 0.0, mx = 0.0;
  for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) {
    float v = tone(o0 + (vec2(i, j) + 0.5) * uCell / 3.0);
    t[j * 3 + i] = v; sum += v; mx = max(mx, v);
  }
  float avg = sum / 9.0;
  float gx = (t[2] + 2.0 * t[5] + t[8]) - (t[0] + 2.0 * t[3] + t[6]);
  float gy = (t[6] + 2.0 * t[7] + t[8]) - (t[0] + 2.0 * t[1] + t[2]);
  float level = pow(clamp((mix(avg, mx, 0.35) - 0.14) * 1.8, 0.0, 1.0), 0.8);
  float index;
  if (mx > 0.4 && length(vec2(gx, gy)) > 1.1 && avg < 0.5) {
    float a = mod(atan(gy, gx) + 1.5707963, 3.14159265);
    index = RAMP + mod(floor(a / 0.78539816 + 0.5), 4.0);
  } else index = floor(level * (RAMP - 0.001));
  float ink = glyph(index, (p - o0) / uCell);
  o = finish(mix(uBg, uInk, clamp(ink * (0.4 + 0.6 * level) * uAmount, 0.0, 1.0)));
}`);
  const vao = fullscreenTriangle(gl, p);
  return {
    draw(source: WebGLTexture, frame: Frame) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, Math.round(ctx.width * ctx.scale), Math.round(ctx.height * ctx.scale));
      gl.useProgram(p.program);
      setCommon(gl, p, ctx, frame);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.uniform1i(p.u.uSource, 0);
      bindGlyphs(gl, p.u, atlas);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteTexture(atlas.texture);
      gl.deleteProgram(p.program);
      gl.deleteVertexArray(vao);
    },
  };
}
