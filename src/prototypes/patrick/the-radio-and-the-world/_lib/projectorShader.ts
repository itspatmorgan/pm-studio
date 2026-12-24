// One projected film in a dark room. Two films run through the gate at once: the reel you move through, and the looks it
// keeps returning to, laid over it as a double exposure. `uBack` is how far the looks have taken over.
export const PROJECTOR = `
precision highp float;
uniform vec2 uRes, uFrame;
uniform float uCentre, uTime, uBack, uOn, uRoll, uStill;
uniform float uPerc, uBass, uStrings;
uniform sampler2D uReel, uLook;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Colour film and black-and-white meet halfway, on one warm stock.
vec3 stock(vec3 c, float keep){
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  return mix(l * vec3(1.07, 0.97, 0.83), c * vec3(1.04, 0.98, 0.9), keep);
}

void main(){
  vec2 f = (gl_FragCoord.xy - vec2(uRes.x * 0.5, uCentre)) / (uFrame * 0.5);
  float tick = floor(uTime * 18.);
  float move = 1. - uStill;
  vec2 weave = (vec2(hash(vec2(tick, 1.)), hash(vec2(tick, 2.))) - 0.5) * 0.006 * (1. + 2. * uPerc) * move;
  vec2 uv = f * 0.5 + 0.5;
  uv.y = 1. - uv.y;

  // Dragging runs the reel through the gate: the picture rolls, with the frame line between.
  float y = uv.y + uRoll;
  float seam = fract(y);
  vec2 at = vec2(uv.x, seam) + weave;
  vec3 reel = stock(texture2D(uReel, clamp(at, 0.003, 0.997)).rgb, 0.62 + 0.3 * uStrings);
  reel *= smoothstep(0., 0.025, seam) * smoothstep(1., 0.975, seam);

  // The looks never roll. They sit a little closer, and steadier.
  vec2 near = (uv - 0.5) * 0.94 + 0.5 - weave * 0.5;
  vec3 look = stock(texture2D(uLook, clamp(near, 0.003, 0.997)).rgb, 0.4 + 0.3 * uStrings);

  float k = clamp(uBack, 0., 1.);
  vec3 col = 1. - (1. - reel * (1. - 0.82 * k)) * (1. - look * k * 1.04);

  float flicker = 1. - (0.08 + 0.1 * uPerc) * hash(vec2(tick, 7.)) * move;
  float line = hash(vec2(floor(uTime * 5.), 3.));
  float scratch = smoothstep(0.0012, 0., abs(uv.x - line)) * step(0.82, hash(vec2(floor(uTime * 5.), 9.))) * 0.14 * move;
  vec2 grainAt = uv * vec2(240., 180.);
  float dust = step(0.9995, hash(floor(grainAt) + tick)) * smoothstep(0.5, 0.1, length(fract(grainAt) - 0.5)) * 0.4 * move;
  float edge = 1. - 0.6 * pow(length(f * vec2(0.88, 0.94)), 2.6);
  vec2 q = abs(f) - 0.93;
  float gate = 1. - smoothstep(0., 0.07, length(max(q, 0.)) + min(max(q.x, q.y), 0.) + 0.0);
  col = (col * flicker + scratch + dust) * edge * (0.96 + 0.16 * uBass);

  // What the screen throws back into the room.
  float out_ = length(max(abs(f) - 1., 0.));
  vec3 spill = vec3(1., 0.86, 0.62) * exp(-out_ * 3.2) * 0.05 * (0.6 + 0.8 * uBass);
  col = mix(spill, col, gate) * uOn;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.03 * uOn;
  gl_FragColor = vec4(col, 1.);
}`;
