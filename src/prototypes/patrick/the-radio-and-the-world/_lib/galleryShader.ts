// A gallery wall with a film projected on it. Two photographs of the same room, lights on (`uRoom`) and off (`uNight`),
// and the film thrown onto the wall between them: it takes the wall's own surface, and its light fills the room.
// Positions are in the photograph: 0 to 1 across and down.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLight, uShift;
uniform float uTime, uDay, uSize, uOpen, uThrow, uReach, uSoft, uSurge, uHit, uStill, uPerc, uBass;
uniform sampler2D uRoom, uNight, uFilm;

const float PHOTO = 16. / 9.;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 film(vec2 uv){
  vec3 c = texture2D(uFilm, clamp(uv, 0.002, 0.998)).rgb;
  return dot(c, vec3(0.3, 0.59, 0.11)) * vec3(1.08, 0.97, 0.82);
}

void main(){
  float wide = uRes.x / uRes.y;
  vec2 s = gl_FragCoord.xy / uRes;
  s.y = 1. - s.y;
  // The photograph covers the screen. On a narrow screen it keeps the player's side of the wall in view.
  float across = min(1., wide / PHOTO);
  float down = min(1., PHOTO / wide);
  float focus = mix(0.4, 0.5, smoothstep(0.3, 1., across));
  vec2 uv = vec2(focus + (s.x - 0.5) * across, 0.5 + (s.y - 0.5) * down);
  uv = (uv - 0.5) * 0.97 + 0.5 + uShift;

  vec3 lit = texture2D(uRoom, uv).rgb;
  vec3 night = texture2D(uNight, uv).rgb;
  float move = 1. - uStill;
  float tick = floor(uTime * 18.);

  // Where the film lands: a small frame on the bare wall, or the whole wall.
  float halfHigh = uSize * 0.5;
  float halfWide = min(halfHigh * 0.75, across * 0.27);
  halfHigh = halfWide / 0.75;
  vec2 small = vec2(halfWide, halfHigh);
  vec2 at = vec2(min(0.75, focus + across * 0.5 - halfWide - 0.03), 0.4);
  vec2 half_ = mix(small, vec2(0.52), uOpen);
  vec2 centre = mix(at, vec2(0.5), uOpen);
  vec2 q = (uv - centre) / half_;

  float shape = half_.x * PHOTO / half_.y;
  vec2 t = q / (1. + 0.04 * uSurge);
  if (shape > 4. / 3.) t.y *= (4. / 3.) / shape; else t.x *= shape / (4. / 3.);
  vec2 weave = (vec2(hash(vec2(tick, 1.)), hash(vec2(tick, 2.))) - 0.5) * 0.004 * (1. + 2. * uPerc) * move;
  vec2 f = t * 0.5 + 0.5 + weave;
  vec3 picture = film(f);
  if (uSoft > 0.0005) {
    picture += film(f + vec2(uSoft, 0.)) + film(f - vec2(uSoft, 0.)) + film(f + vec2(0., uSoft)) + film(f - vec2(0., uSoft));
    picture /= 5.;
  }
  vec2 e = abs(q) - 1.;
  float inside = 1. - smoothstep(-0.03, 0.02, max(e.x, e.y));
  float flicker = 1. - (0.05 + 0.09 * uPerc) * hash(vec2(tick, 7.)) * move;
  float lens = 1. - 0.35 * pow(length(q * 0.8), 3.);

  // How bright the film is right now, taken at a few points: that much light comes back off the wall into the room.
  vec3 glow = (film(vec2(0.3, 0.3)) + film(vec2(0.7, 0.3)) + film(vec2(0.5, 0.5)) + film(vec2(0.3, 0.7)) + film(vec2(0.7, 0.7))) / 5.;
  float near = exp(-length((uv - centre) * vec2(PHOTO, 1.)) * mix(2.6, 0.6, uOpen));

  // The light you carry shows the room where it falls.
  vec2 away = (uv - uLight) * vec2(PHOTO, 1.);
  float torch = exp(-dot(away, away) / (uReach * uReach));

  vec3 room = mix(night, lit, clamp(uDay + torch * 0.5 * (1. - uOpen), 0., 1.));
  vec3 bounce = lit * glow * near * (0.16 + 0.3 * uOpen) * uThrow * flicker;
  vec3 thrown = lit * (picture * lens * (0.72 + 0.4 * uOpen + 0.25 * uSurge + 0.12 * uBass) + 0.025) * inside * uThrow * flicker;
  // The pilot light on the player keeps time with the bass.
  vec2 pilot = (uv - vec2(0.3135, 0.5095)) * vec2(PHOTO, 1.);
  vec3 lamp = vec3(1., 0.6, 0.25) * exp(-dot(pilot, pilot) / 0.0009) * 0.35 * uBass * uThrow;

  vec3 col = room * (1. - 0.55 * inside * uThrow * (1. - uDay)) + bounce + thrown + lamp + uHit * lit * 0.35;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02 * (1. - uDay);
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
