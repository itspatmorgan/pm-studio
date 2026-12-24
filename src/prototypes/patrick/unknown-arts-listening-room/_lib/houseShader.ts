// One painted room, in three years, lit by the song. The room is dark until a part plays; each part lights its own corner.
export const HOUSE = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uYear, uOn, uPush;
uniform float uPiano, uLamp, uWindow, uFloor, uRoom, uRain;
uniform sampler2D uA, uB, uC;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pool(vec2 uv, vec2 c, vec2 r){ vec2 d = (uv - c) / r; return exp(-dot(d, d)); }

vec3 room(vec2 uv){
  vec3 a = texture2D(uA, uv).rgb, b = texture2D(uB, uv).rgb, c = texture2D(uC, uv).rgb;
  return uYear < 1. ? mix(a, b, smoothstep(0.2, 0.8, uYear)) : mix(b, c, smoothstep(0.2, 0.8, uYear - 1.));
}

void main(){
  // The painting covers the canvas, whatever its shape, and drifts in a little as the song goes on.
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1. - uv.y;
  float canvas = uRes.x / uRes.y, picture = 16. / 9.;
  vec2 fit = canvas > picture ? vec2(1., picture / canvas) : vec2(canvas / picture, 1.);
  uv = (uv - 0.5) * fit / (1. + 0.07 * uPush) + vec2(0.5, 0.5 + 0.015 * uPush);

  // Between years it tears, like a station changing.
  float between = 4. * fract(uYear) * (1. - fract(uYear));
  uv.x += (hash(vec2(floor(uv.y * 90.), floor(uTime * 24.))) - 0.5) * 0.03 * between * between;

  vec3 paint = room(uv);
  vec3 warm = vec3(1., 0.82, 0.58), cool = vec3(0.55, 0.7, 1.);
  vec3 light = vec3(0.02, 0.026, 0.045);
  light += warm * pool(uv, vec2(0.742, 0.548), vec2(0.035, 0.05)) * 1.5 * uOn;
  light += warm * pool(uv, vec2(0.83, 0.42), vec2(0.24, 0.4)) * 1.15 * uLamp;
  light += warm * pool(uv, vec2(0.21, 0.5), vec2(0.2, 0.34)) * 1.1 * uPiano;
  float rain = 0.75 + 0.5 * hash(vec2(floor(uv.x * 160.), floor(uv.y * 12. - uTime * 9.)));
  light += cool * pool(uv, vec2(0.5, 0.4), vec2(0.12, 0.3)) * 1.5 * uWindow * mix(1., rain, uRain);
  light += cool * pool(uv, vec2(0.5, 0.86), vec2(0.2, 0.12)) * 0.4 * uWindow;
  light += warm * pool(uv, vec2(0.5, 0.97), vec2(0.55, 0.22)) * 0.9 * uFloor;
  light += vec3(0.9, 0.86, 0.8) * uRoom;

  vec3 col = paint * light;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * (0.025 + 0.2 * between * between);
  vec2 q = gl_FragCoord.xy / uRes - 0.5;
  col *= 1. - 0.9 * dot(q, q);
  gl_FragColor = vec4(col, 1.);
}`;
