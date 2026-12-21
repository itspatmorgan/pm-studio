import { FRAGMENT_GLSL, rng, setCommon, type Pattern } from '../core';
import { createProgram, createTarget, deleteTarget, fullscreenTriangle, FULLSCREEN_VERT } from '../gl';

const GRID_HEIGHT = 210;

/**
 * Gray–Scott reaction–diffusion, simulated on a small grid on the GPU and drawn as contour lines at full resolution.
 * It grows from a few seeds into coral; the pointer feeds it new growth.
 */
export const reactionDiffusion: Pattern = {
  id: 'reaction-diffusion',
  label: 'Reaction–diffusion',
  motion: 'Coral grows out from a few seeds and keeps shifting; the pointer seeds new growth.',
  stillAt: 7,
  settings: { scale: { label: 'Scale', min: 0.7, max: 1.5, step: 0.05 }, detail: { label: 'Seeds', min: 0.5, max: 3, step: 0.05 } },
  create(ctx) {
    const { gl } = ctx;
    const gh = Math.round(GRID_HEIGHT / ctx.settings.scale), gw = Math.round((gh * ctx.width) / ctx.height);
    const random = rng(ctx.seed);
    const start = new Float32Array(gw * gh * 4);
    for (let i = 0; i < gw * gh; i++) start[i * 4] = 1;
    for (let s = 0, seeds = Math.round(6 * ctx.settings.detail); s < seeds; s++) {
      const x0 = Math.floor(gw * (0.15 + random() * 0.7)), y0 = Math.floor(gh * (0.2 + random() * 0.6));
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) start[((y0 + y) * gw + x0 + x) * 4 + 1] = 1;
    }
    // Half floats lose the small steps this simulation takes, so it needs full float targets.
    const grids = [0, 1].map(() => createTarget(gl, gw, gh, 'rgba32f', start, gl.REPEAT));
    const step = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
uniform sampler2D uGrid; uniform vec2 uSize; uniform vec3 uFeed;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize, e = 1.0 / uSize;
  vec2 c = texture(uGrid, uv).xy;
  vec2 lap = -c + 0.2 * (texture(uGrid, uv + vec2(e.x, 0)).xy + texture(uGrid, uv - vec2(e.x, 0)).xy + texture(uGrid, uv + vec2(0, e.y)).xy + texture(uGrid, uv - vec2(0, e.y)).xy)
    + 0.05 * (texture(uGrid, uv + e).xy + texture(uGrid, uv - e).xy + texture(uGrid, uv + vec2(e.x, -e.y)).xy + texture(uGrid, uv + vec2(-e.x, e.y)).xy);
  float f = 0.0545, k = 0.062, r = c.x * c.y * c.y;
  vec2 n = c + vec2(lap.x - r + f * (1.0 - c.x), 0.5 * lap.y + r - (k + f) * c.y);
  if (uFeed.z > 0.5 && distance(gl_FragCoord.xy, uFeed.xy) < 3.0) n.y = 0.9;
  o = vec4(clamp(n, 0.0, 1.0), 0.0, 1.0);
}`);
    const show = createProgram(gl, FULLSCREEN_VERT, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
uniform sampler2D uGrid;
out vec4 o;
void main() {
  vec2 p = artCoord();
  float b = texture(uGrid, vec2(p.x, uArt.y - p.y) / uArt).y;
  float v = b * 9.0;
  float edge = isoline(v, 1.0) * step(0.5, v) * step(v, 3.5);
  float fill = smoothstep(0.18, 0.24, b) * 0.12;
  o = paint(max(fill, edge * 0.9));
}`);
    const vaoStep = fullscreenTriangle(gl, step), vaoShow = fullscreenTriangle(gl, show);
    let current = 0, done = 0;
    return {
      draw(frame) {
        const wanted = Math.floor(60 + frame.time * 900);
        // A frame never runs more than 40 steps, so a long pause can't cause a spike; a still runs them all once.
        const limit = frame.still ? Infinity : 40;
        gl.viewport(0, 0, gw, gh);
        gl.useProgram(step.program);
        gl.uniform2f(step.u.uSize, gw, gh);
        gl.uniform3f(step.u.uFeed, (frame.pointer.x / ctx.width) * gw, gh - (frame.pointer.y / ctx.height) * gh, frame.pointer.active ? 1 : 0);
        gl.bindVertexArray(vaoStep);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(step.u.uGrid, 0);
        // A still at a time before what's simulated starts over; motion never goes back.
        if (frame.still && done > wanted) {
          for (const g of grids) {
            gl.bindTexture(gl.TEXTURE_2D, g.texture);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RGBA, gl.FLOAT, start);
          }
          done = 0;
        }
        for (let n = 0; done < wanted && n < limit; n++, done++) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, grids[1 - current].framebuffer);
          gl.bindTexture(gl.TEXTURE_2D, grids[current].texture);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          current = 1 - current;
        }
        ctx.bindOutput();
        gl.useProgram(show.program);
        setCommon(gl, show, ctx, frame);
        gl.bindTexture(gl.TEXTURE_2D, grids[current].texture);
        gl.uniform1i(show.u.uGrid, 0);
        gl.bindVertexArray(vaoShow);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      },
      dispose() {
        grids.forEach((g) => deleteTarget(gl, g));
        gl.deleteProgram(step.program);
        gl.deleteProgram(show.program);
        gl.deleteVertexArray(vaoStep);
        gl.deleteVertexArray(vaoShow);
      },
    };
  },
};
