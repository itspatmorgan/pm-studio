// ADÉ's prism as light: a glass pyramid, traced per pixel, that turns slowly, splits what is behind it into ADÉ's greens and blues, and
// dissolves at its foot into the glow it casts. Output is premultiplied, so it sits on a light or a dark card.
export const PRISM_VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
export const PRISM_FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float time;
const float TOP = 1.05, FOOT = -.95, HALF = .86;

vec3 tint(float x) { // ADÉ's own range, cream to blue
  vec3 a = vec3(.93, 1., .78), b = vec3(.36, .95, .72), c = vec3(0., .70, .56), d = vec3(.42, .92, 1.), e = vec3(.38, .62, 1.);
  x = clamp(x, 0., 1.) * 4.;
  return x < 1. ? mix(a, b, x) : x < 2. ? mix(b, c, x - 1.) : x < 3. ? mix(c, d, x - 2.) : mix(d, e, x - 3.);
}
vec3 room(vec3 d) { // what the glass sees: a soft field of color with two bright panels
  float sweep = .5 + .5 * sin(d.x * 2.6 + d.y * 1.7 + time * .35);
  vec3 c = tint(sweep * .8 + .16 * d.y + .1);
  c *= .82 + .5 * smoothstep(-.7, .8, d.y + .35 * d.x);
  c += vec3(.95, 1., 1.) * .9 * smoothstep(.2, 0., abs(d.x + .55 + .12 * d.y)) * smoothstep(-.5, .5, d.y + .4);
  c += vec3(.55, .8, 1.) * .5 * smoothstep(.12, 0., abs(d.x - .72)) * smoothstep(-.6, .2, d.y);
  return c;
}
vec3 side(int i) {
  float a = float(i) * 1.5707963, h = TOP - FOOT, l = length(vec2(h, HALF));
  return vec3(cos(a) * h, HALF, sin(a) * h) / l;
}
vec2 span(vec3 o, vec3 d, out vec3 n0, out vec3 n1) { // where a ray enters and leaves the pyramid
  float t0 = -1e4, t1 = 1e4; n0 = n1 = vec3(0.);
  for (int i = 0; i < 5; i++) {
    vec3 n = i < 4 ? side(i) : vec3(0., -1., 0.);
    float k = dot(n, d), q = -dot(n, o - (i < 4 ? vec3(0., TOP, 0.) : vec3(0., FOOT, 0.))), t = q / k;
    if (k < 0.) { if (t > t0) { t0 = t; n0 = n; } } else if (t < t1) { t1 = t; n1 = n; }
  }
  return vec2(t0, t1);
}
float edge(vec3 p, vec3 n) { // distance to the nearest other side
  float m = 9.;
  for (int i = 0; i < 4; i++) { vec3 s = side(i); if (dot(s, n) < .999) m = min(m, -dot(s, p - vec3(0., TOP, 0.))); }
  return max(m, 0.);
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec4 prism(vec2 uv) {
  vec3 o = vec3(0., .5, 6.2), d = normalize(vec3(uv * .28, -1.) + vec3(0., -.075, 0.));
  float a = time * .42 + .5; mat2 m = turn(a), w = turn(-a);
  o.xz = m * o.xz; d.xz = m * d.xz;
  vec3 n, x; vec2 t = span(o, d, n, x);
  if (t.x > t.y) return vec4(0.);
  vec3 p = o + d * t.x, r = reflect(d, n), c = vec3(0.); r.xz = w * r.xz;
  float f = .05 + .95 * pow(1. - max(dot(-d, n), 0.), 4.), back = 0., thick = 0.;
  for (int i = 0; i < 3; i++) { // red, green and blue each bend a little more
    float ior = 1.28 + .07 * float(i);
    vec3 q = refract(d, n, 1. / ior), e0, e1; vec2 s = span(p - n * .001, q, e0, e1);
    vec3 g = p + q * s.y, u = refract(q, -e1, ior); if (dot(u, u) < .01) u = reflect(q, -e1);
    u.xz = w * u.xz;
    vec3 seen = room(u); c += i == 0 ? vec3(seen.r, 0., 0.) : i == 1 ? vec3(0., seen.g, 0.) : vec3(0., 0., seen.b);
    if (i == 1) { back = exp(-edge(g, e1) * 34.); thick = s.y; }
  }
  vec3 wn = n, wp = p; wn.xz = w * wn.xz; wp.xz = w * wp.xz;
  float h = (p.y - FOOT) / (TOP - FOOT);
  c = mix(c, tint(.5 + .42 * wn.x + .42 * wp.x + .3 * (h - .55)) * (.85 + .3 * h), .62 * (1. - exp(-thick * 1.1)));
  c = mix(c, room(r) * 1.15, f);
  c += vec3(.75, 1., .95) * back * .38 * smoothstep(.2, .5, h);
  c += vec3(1.) * .2 * smoothstep(.16, 0., abs(wp.x * .8 + h - .25 - 1.6 * fract(time * .11))); // a sheen crosses the front
  c += vec3(1.) * (exp(-edge(p, n) * 90.) * .85 + exp(-edge(p, n) * 14.) * .12);
  float scan = fract(time * .19) * 1.7 - .35; // a band of light climbs the glass as ADÉ works
  c += tint(.05 + .5 * h) * exp(-pow((h - scan) * 9., 2.)) * .55;
  c = mix(c, vec3(.74, 1., .91), .9 * smoothstep(.46, .16, h));
  float alpha = smoothstep(.0, .5, h);
  return vec4(c * alpha, alpha);
}
vec4 glow(vec2 uv) { // the light it casts, wider and warmer to one side
  float breathe = 1. + .07 * sin(time * 1.3);
  vec2 q = (uv - vec2(.0, -.50)) / (vec2(1.15, .34) * breathe);
  float pool = exp(-dot(q, q) * 1.5), core = exp(-dot(q * vec2(2.1, 1.7), q * vec2(2.1, 1.7)) * 1.3);
  vec3 c = mix(tint(.0), tint(.32), smoothstep(-1.1, -.1, uv.x + .25 * sin(time * .5)));
  c = mix(c, tint(.78), smoothstep(.1, 1.5, uv.x + .25 * sin(time * .4)));
  c = mix(c, vec3(.88, 1., .96), core * .55);
  float alpha = clamp(pool * .5 + core * .34, 0., .9);
  return vec4(c * alpha, alpha);
}
void main() {
  vec4 sum = vec4(0.);
  for (int i = 0; i < 4; i++) {
    vec2 j = vec2(mod(float(i), 2.), floor(float(i) / 2.)) * .5 - .25;
    vec2 uv = ((gl_FragCoord.xy + j) - .5 * size) / (.5 * size.y) * 1.22 + vec2(0., -.12);
    sum += clamp(prism(uv), 0., 1.);
  }
  sum *= .25;
  vec2 uv = (gl_FragCoord.xy - .5 * size) / (.5 * size.y) * 1.22 + vec2(0., -.12);
  vec4 g = glow(uv);
  vec2 e = smoothstep(vec2(0.), vec2(.16, .1), .5 - abs(gl_FragCoord.xy / size - .5)); g *= e.x * e.y; // never reaches the canvas edge
  vec4 c = sum + g * (1. - sum.a);
  c.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255. * c.a;
  gl_FragColor = c;
}`;
