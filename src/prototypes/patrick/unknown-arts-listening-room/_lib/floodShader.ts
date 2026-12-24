// The film on a dark wall. In the verse it is a small frame you can only see by the light you carry (`uLight`).
// `uOpen` takes it from that small frame to the whole screen; `uFlood` lights all of it at once.
export const FLOOD = `
precision highp float;
uniform vec2 uRes, uLight;
uniform float uTime, uSize, uOpen, uFlood, uReach, uSoft, uOn, uSurge, uHit, uStill, uPerc, uBass;
uniform sampler2D uFilm;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 film(vec2 uv){
  vec3 c = texture2D(uFilm, clamp(uv, 0.002, 0.998)).rgb;
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  return l * vec3(1.08, 0.97, 0.82);
}

void main(){
  float wide = uRes.x / uRes.y;
  // Everything is measured in screen heights from the middle, y up.
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float move = 1. - uStill;
  float tick = floor(uTime * 18.);

  vec2 small = vec2(min(4. / 3., wide * 1.7) , 1.) * 0.5 * uSize;
  small = vec2(min(small.x, wide * 0.46), min(small.x, wide * 0.46) * 0.75);
  vec2 half_ = mix(small, vec2(wide, 1.) * 0.5, uOpen);
  vec2 centre = vec2(0., mix(0.05, 0., uOpen));
  vec2 q = (p - centre) / half_;

  // The picture is 4:3 and covers its frame.
  float shape = half_.x / half_.y;
  vec2 t = q / (1. + 0.05 * uSurge);
  if (shape > 4. / 3.) t.y *= (4. / 3.) / shape; else t.x *= shape / (4. / 3.);
  vec2 weave = (vec2(hash(vec2(tick, 1.)), hash(vec2(tick, 2.))) - 0.5) * 0.004 * (1. + 2. * uPerc) * move;
  vec2 uv = vec2(t.x, -t.y) * 0.5 + 0.5 + weave;
  vec3 col = film(uv);
  if (uSoft > 0.0005) {
    col += film(uv + vec2(uSoft, 0.)) + film(uv - vec2(uSoft, 0.)) + film(uv + vec2(0., uSoft)) + film(uv - vec2(0., uSoft));
    col += film(uv + uSoft * 0.7) + film(uv - uSoft * 0.7) + film(uv + vec2(uSoft, -uSoft) * 0.7) + film(uv - vec2(uSoft, -uSoft) * 0.7);
    col /= 9.;
  }

  // The light you carry: it shows the film where it falls, and barely touches the wall.
  float d = length(p - uLight);
  float lit = exp(-d * d / (uReach * uReach));
  float seen = mix(0.035 + 1.15 * lit, 1., uFlood);

  vec2 e = abs(q) - 1.;
  float inside = 1. - smoothstep(-0.02, 0.012, max(e.x, e.y));
  float edge = 1. - 0.5 * pow(length(q * 0.82), 3.);
  float flicker = 1. - (0.06 + 0.1 * uPerc) * hash(vec2(tick, 7.)) * move;
  col *= seen * edge * flicker * (0.95 + 0.14 * uBass + 0.28 * uSurge);
  col += uHit * vec3(1., 0.93, 0.8) * 0.5;

  vec3 wall = vec3(1., 0.84, 0.6) * (0.03 * lit + 0.012 * exp(-length(max(abs(q) - 1., 0.)) * 5.) * (0.4 + uBass));
  col = mix(wall * (1. - uFlood), col, inside);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.025;
  gl_FragColor = vec4(max(col, 0.) * uOn, 1.);
}`;
