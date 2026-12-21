import { COMMON_GLSL, FRAGMENT_GLSL, ease, rng, setCommon, type Frame, type Pattern, type PatternContext } from '../core';
import { createInk } from '../ink';
import { attributes, createProgram } from '../gl';
import { createNoise } from '../noise';

/**
 * Tiles: one quad per tile, drawn in a single instanced call. Each tile's fragment shader draws its own content
 * from a few numbers, so turning, revealing or lighting a tile costs nothing on the CPU.
 * `fields` names the per-tile attributes after the rectangle (x, y, w, h); `body` writes the coverage `a` from
 * `local` (art units from the tile's top left) and those attributes.
 */
function createTiles(ctx: PatternContext, tiles: Float32Array, fields: [string, number][], body: string, extra = '') {
  const { gl } = ctx;
  const declare = (dir: 'in' | 'out' | 'flat out' | 'flat in', prefix: string) =>
    fields.map(([name, size]) => `${dir} ${size === 1 ? 'float' : `vec${size}`} ${prefix}${name};`).join('\n');
  const p = createProgram(gl, `#version 300 es
precision highp float;
${COMMON_GLSL}
in vec2 aCorner; in vec4 aRect;
${declare('in', 'a')}
out vec2 vLocal; flat out vec4 vRect;
${declare('flat out', 'v')}
void main() {
  vec2 art = aRect.xy + aCorner * aRect.zw;
  vLocal = aCorner * aRect.zw; vRect = aRect;
  ${fields.map(([name]) => `v${name} = a${name};`).join(' ')}
  gl_Position = vec4(art.x / uArt.x * 2.0 - 1.0, 1.0 - art.y / uArt.y * 2.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
${extra}
in vec2 vLocal; flat in vec4 vRect;
${declare('flat in', 'v')}
out vec4 o;
void main() {
  vec2 local = vLocal, size = vRect.zw; vec2 center = vRect.xy + size * 0.5;
  float a = 0.0;
  ${body}
  if (a <= 0.0) discard;
  o = vec4(a, 0.0, 0.0, a);
}`);
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  attributes(gl, p, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [['aCorner', 2]]);
  attributes(gl, p, tiles, [['aRect', 4], ...fields.map(([name, size]): [string, number] => [`a${name}`, size])], 1);
  gl.bindVertexArray(null);
  const count = tiles.length / (4 + fields.reduce((n, [, s]) => n + s, 0));
  return {
    program: p,
    draw(frame: Frame, set?: () => void) {
      gl.useProgram(p.program);
      setCommon(gl, p, ctx, frame);
      set?.();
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

// ── Truchet ───────────────────────────────────────────────────────────────────

export const truchet: Pattern = {
  id: 'truchet',
  label: 'Truchet',
  motion: 'Tiles turn a quarter at a time, rewiring the paths; tiles near the pointer lean toward it.',
  stillAt: 0,
  settings: { scale: { label: 'Tile size', min: 0.5, max: 2, step: 0.05 }, detail: { label: 'Splits', min: 0, max: 2, step: 0.05 } },
  create(ctx) {
    const random = rng(ctx.seed), { fbm } = createNoise(ctx.seed);
    const base = 105 * ctx.settings.scale, tiles: number[] = [];
    const split = (x: number, y: number, s: number, depth: number) => {
      if (depth < 2 && random() < (0.5 + fbm(x * 0.004, y * 0.004) * 0.4) * ctx.settings.detail) {
        const h = s / 2;
        split(x, y, h, depth + 1); split(x + h, y, h, depth + 1); split(x, y + h, h, depth + 1); split(x + h, y + h, h, depth + 1);
      } else tiles.push(x, y, s, s, random() < 0.5 ? 0 : 1, random() * 9, Math.max(2, Math.round(s / 13)));
    };
    for (let y = -base / 2; y < ctx.height; y += base) for (let x = -base / 3; x < ctx.width; x += base) split(x, y, base, 0);
    const ink = createInk(ctx);
    const quads = createTiles(ctx, new Float32Array(tiles), [['Turn', 1], ['When', 1], ['Rings', 1]], `
  // a tile turns a quarter every 9 seconds, at its own moment, easing in and out
  float since = uTime - vWhen, turns = since < 0.0 ? 0.0 : floor(since / 9.0) + 1.0;
  float p = since < 0.0 ? 0.0 : clamp(mod(since, 9.0) / 0.9, 0.0, 1.0);
  p = p < 0.5 ? 4.0 * p * p * p : 1.0 - pow(-2.0 * p + 2.0, 3.0) / 2.0;
  float near = uPointer.z * max(0.0, 1.0 - distance(uPointer.xy, center) / 140.0);
  float angle = (vTurn + max(0.0, turns - 1.0) + (turns > 0.0 ? p : 0.0) + near) * 1.5707963;
  vec2 q = local - size * 0.5;
  q = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * q;
  float s = size.x, halfW = s * 0.5;
  // arcs around two opposite corners
  float d = min(length(q + halfW), length(q - halfW));
  float k = clamp(floor(d / halfW * (vRings + 0.5) + 0.5), 1.0, vRings);
  float ring = halfW * k / (vRings + 0.5);
  bool outer = k == vRings;
  a = stroke(abs(d - ring), outer ? 1.3 : 0.8) * (outer ? 0.85 : 0.45);`);
    return {
      draw(frame) {
        ink.begin();
        quads.draw(frame);
        ink.end(frame);
      },
      dispose() {
        ink.dispose();
        quads.dispose();
      },
    };
  },
};

// ── Subdivision ───────────────────────────────────────────────────────────────

export const subdivision: Pattern = {
  id: 'subdivision',
  label: 'Subdivision',
  motion: 'Rectangles split one by one until the page is filled, then their hatching drifts; the pointer fills the one under it.',
  grows: true,
  stillAt: 6,
  settings: { scale: { label: 'Hatch spacing', min: 0.5, max: 2.5, step: 0.05 }, detail: { label: 'Splits', min: 0.3, max: 2, step: 0.05 } },
  create(ctx) {
    const random = rng(ctx.seed), rects: number[][] = [], more = ctx.settings.detail;
    const split = (x: number, y: number, w: number, h: number, d: number) => {
      const least = 40 / Math.sqrt(more);
      if (d > 2 + 4 * more || (d > 2 && random() < 0.22 / more) || w < least || h < least) return void rects.push([x, y, w, h]);
      if (w > h ? random() < 0.8 : random() < 0.2) {
        const t = w * (0.3 + random() * 0.4);
        split(x, y, t, h, d + 1); split(x + t, y, w - t, h, d + 1);
      } else {
        const t = h * (0.3 + random() * 0.4);
        split(x, y, w, t, d + 1); split(x, y + t, w, h - t, d + 1);
      }
    };
    split(24, 24, ctx.width - 48, ctx.height - 48, 0);
    // kind: 0 hatch, 1 fill, 2 rings, 3 empty; detail: hatch angle index and gap
    const data = rects.flatMap((r, i) => {
      const kind = random(), angle = Math.floor(random() * 4), gap = 3 + Math.floor(random() * 4) * 2;
      return [...r, kind < 0.45 ? 0 : kind < 0.6 ? 1 : kind < 0.72 ? 2 : 3, angle, gap, i / rects.length];
    });
    const ink = createInk(ctx);
    const quads = createTiles(ctx, new Float32Array(data), [['Kind', 1], ['Angle', 1], ['Gap', 1], ['Order', 1]], `
  float shown = clamp((uGrowth - vOrder) * 30.0, 0.0, 1.0);
  if (shown <= 0.0) discard;
  float pad = 4.0;
  vec2 inner = size * 0.5 - pad, q = local - size * 0.5;
  vec2 e = abs(q) - inner;
  float outside = max(e.x, e.y);
  float border = stroke(abs(outside), 1.0) * 0.9;
  float content = 0.0;
  if (outside < 0.0) {
    bool hover = uPointer.z > 0.5 && all(lessThan(abs(uPointer.xy - center), inner));
    if (vKind == 0.0) {
      float t = vAngle * 0.78539816;
      float v = dot(q, vec2(-sin(t), cos(t))) / (vGap * uSize) + uTime * 0.12;
      content = isoline(v, 0.8) * 0.6;
    } else if (vKind == 1.0) content = 0.14;
    else if (vKind == 2.0) {
      float d = length(q), r = min(size.x, size.y) * 0.4;
      content = d < r ? isoline((r - d) / 5.0 - fract(r / 5.0) + 0.5, 0.8) * 0.6 : 0.0;
    }
    if (hover) content = max(content, 0.22);
  }
  a = max(border, content) * shown;`, 'uniform float uGrowth;');
    return {
      draw(frame) {
        ink.begin();
        quads.draw(frame, () => ctx.gl.uniform1f(quads.program.u.uGrowth, ease(Math.min(1, frame.time / 4.5)) * 1.04));
        ink.end(frame);
      },
      dispose() {
        ink.dispose();
        quads.dispose();
      },
    };
  },
};
