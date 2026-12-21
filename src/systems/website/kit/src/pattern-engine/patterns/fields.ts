import { bindGlyphs, glyphAtlas, GLYPH_GLSL, ASCII_RAMP } from '../ascii';
import { fieldPattern, rng, type Pattern } from '../core';

// Patterns that are one full-screen shader: every pixel works out its own ink, so motion costs the same as a still.

export const contours: Pattern = {
  id: 'contours',
  label: 'Contours',
  motion: 'The terrain drifts and reshapes slowly; the pointer raises a hill.',
  stillAt: 0,
  settings: { scale: { label: 'Scale', min: 0.5, max: 2, step: 0.05 }, detail: { label: 'Levels', min: 0.4, max: 2, step: 0.05 } },
  create: fieldPattern(`
  vec2 q = p / uArt.y * 1.25 / uSize + uSeed;
  float f = warpField(q, uTime * 0.05) + 0.55 * pointerLens(p, 95.0);
  float v = f * 11.0 * uDetail;
  bool index = mod(floor(v + 0.5), 5.0) == 0.0;
  o = paint(isoline(v, index ? 1.6 : 0.75) * (index ? 0.95 : 0.5));`),
};

export const ripples: Pattern = {
  id: 'ripples',
  label: 'Ripples',
  motion: 'Waves spread from three sources through parallel lines; the pointer is a fourth.',
  stillAt: 0,
  settings: { scale: { label: 'Line spacing', min: 0.6, max: 2.5, step: 0.05 }, detail: { label: 'Wave height', min: 0, max: 2.5, step: 0.05 } },
  create: (ctx) => {
    const random = rng(ctx.seed);
    const sources = Array.from({ length: 3 }, () => [ctx.width * (0.15 + random() * 0.7), ctx.height * (0.2 + random() * 0.6), 0.035 + random() * 0.03]).flat();
    return fieldPattern(`
  float dy = 0.0;
  for (int i = 0; i < 3; i++) { float d = distance(p, uSources[i].xy); dy += sin(d * uSources[i].z - uTime * 2.2) * 9.0 * exp(-d / 420.0); }
  float d = distance(p, uPointer.xy);
  dy = dy * uDetail + uPointer.z * sin(d * 0.06 - uTime * 4.0) * 12.0 * exp(-d / 160.0);
  o = paint(isoline((p.y - dy) / (9.0 * uSize), 0.9) * 0.8);`, 'uniform vec3 uSources[3];', (gl, p) => ({ each: () => gl.uniform3fv(p.u['uSources[0]'], sources) }))(ctx);
  },
};

/**
 * Tone fields: patterns defined as light and dark, not lines. Standard draws them as a fine halftone;
 * ASCII sets each cell in type from the tone at its center, which is sharper than reading the halftone back.
 */
function tonePattern(tone: string, cell: number): Pattern['create'] {
  return (ctx) => {
    return fieldPattern(ctx.ascii ? `
  vec2 id = floor(p / uCell), center = (id + 0.5) * uCell;
  float v = clamp(tone(center), 0.0, 1.0);
  float g = glyph(floor(v * (uGlyphCount - 0.001)), (p - id * uCell) / uCell);
  o = paint(g * (0.3 + 0.7 * v));` : `
  float s = 8.0; vec2 id = floor(p / s), c = (id + 0.5) * s;
  float v = clamp(tone(c), 0.0, 1.0), r = sqrt(v * uWeight) * 0.55 * s;
  o = paint(clamp((r - distance(p, c)) * uScale + 0.5, 0.0, 1.0) * min(1.0, r * uScale) * (0.45 + 0.55 * v));`, `${GLYPH_GLSL}\n${tone}`, (gl, p) => {
      if (!ctx.ascii) return {};
      const atlas = glyphAtlas(gl, ASCII_RAMP, cell, ctx.scale);
      return { each: () => bindGlyphs(gl, p.u, atlas, 0), dispose: () => gl.deleteTexture(atlas.texture) };
    })(ctx);
  };
}

export const planet: Pattern = {
  id: 'planet',
  label: 'Planet',
  motion: 'A lit globe turns; the pointer moves the light.',
  stillAt: 2,
  nativeAscii: true,
  settings: { scale: { label: 'Size', min: 0.5, max: 1.2, step: 0.05 }, detail: { label: 'Land', min: 0.4, max: 3, step: 0.05 } },
  create: tonePattern(`
float tone(vec2 p) {
  vec2 c = vec2(uArt.x * 0.66, uArt.y * 0.5); float r = uArt.y * 0.4 * uSize;
  vec2 n = (p - c) / r; float d = dot(n, n); if (d > 1.0) return 0.0;
  vec3 N = vec3(n.x, -n.y, sqrt(1.0 - d));
  vec2 look = uPointer.z * (uPointer.xy - c) / uArt.y;
  vec3 L = normalize(vec3(-0.5 + look.x, 0.6 - look.y, 0.62));
  float lit = max(0.0, dot(N, L));
  float a = uTime * 0.25; vec3 w = vec3(N.x * cos(a) + N.z * sin(a), N.y, -N.x * sin(a) + N.z * cos(a));
  float land = snoise(w * 1.8 * uDetail + uSeed) > 0.05 ? 1.0 : 0.45;
  return 0.08 + pow(lit, 1.2) * land;
}`, 12),
};

export const field: Pattern = {
  id: 'field',
  label: 'Field',
  motion: 'Bands of tone fold and drift; the pointer lifts the field.',
  stillAt: 0,
  nativeAscii: true,
  settings: { scale: { label: 'Scale', min: 0.5, max: 2.5, step: 0.05 }, detail: { label: 'Bands', min: 0.3, max: 2.5, step: 0.05 } },
  create: tonePattern(`
float tone(vec2 p) {
  vec2 q = p / uArt.y * 1.6 / uSize + uSeed;
  float v = warpField(q, uTime * 0.08) + 0.6 * pointerLens(p, 95.0);
  return max(0.0, (v + 0.4) / 1.4) * (0.35 + 0.65 * abs(sin(v * 9.0 * uDetail)));
}`, 14),
};
