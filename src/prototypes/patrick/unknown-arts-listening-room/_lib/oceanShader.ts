// The sea at night, drawn per pixel. The song moves it: the bass is its swell, the percussion rings out from the radio's
// lamp, the strings are the light on the horizon, the reverb is the fog. Four old films stand out past the horizon and are
// seen only as their reflections; under the surface they hang in the dark, clear.
export const OCEAN = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uYaw, uPitch, uCamY, uFocal, uLit, uFilmOn;
uniform float uPiano, uPerc, uBass, uStrings, uReverb;
uniform vec4 uFace;
uniform sampler2D uFilm;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}

const vec3 LAMP = vec3(1.7, 0.3, 7.5);

float wave(vec2 p){
  float t = uTime;
  float swell = 0.22 + 1.5 * uBass;
  float h = swell * 0.34 * sin(dot(p, vec2(0.11, 0.29)) + t * 0.55);
  h += swell * 0.2 * sin(dot(p, vec2(-0.25, 0.17)) + t * 0.75 + 1.3);
  h += 0.09 * sin(dot(p, vec2(0.85, 0.5)) + t * 1.3);
  h += 0.05 * sin(dot(p, vec2(-0.7, 1.25)) + t * 1.8);
  h += 0.07 * (noise(p * 1.6 + vec2(t * 0.35, -t * 0.2)) - 0.5);
  float d = length(p - LAMP.xz);
  h += uPerc * 0.13 * sin(d * 4.6 - t * 8.5) * exp(-d * 0.16);
  return h;
}

vec3 films(vec3 ro, vec3 rd, float centre, float radius, float gain){
  vec3 col = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float a = (float(i) - 1.5) * 0.58;
    vec3 n = vec3(sin(a), 0., cos(a));
    float d = dot(rd, n);
    if (d <= 0.001) continue;
    vec3 c = n * radius + vec3(0., centre, 0.);
    vec3 h = ro + rd * (dot(c - ro, n) / d);
    float u = dot(h - c, vec3(cos(a), 0., -sin(a))) / 15.;
    float v = (h.y - c.y) / 11.25;
    float m = smoothstep(1., 0.45, abs(u)) * smoothstep(1., 0.4, abs(v));
    if (m <= 0.) continue;
    vec2 cell = vec2(mod(float(i), 2.), floor(float(i) / 2.));
    vec2 st = (cell + 0.02 + vec2(u * 0.5 + 0.5, 0.5 - v * 0.5) * 0.96) * 0.5;
    vec3 tx = texture2D(uFilm, st).rgb;
    tx = mix(tx, vec3(dot(tx, vec3(0.3, 0.6, 0.1))) * vec3(1.08, 0.96, 0.8), 0.35);
    float face = i == 0 ? uFace.x : i == 1 ? uFace.y : i == 2 ? uFace.z : uFace.w;
    float flicker = 0.9 + 0.1 * hash(vec2(floor(uTime * 18.), float(i)));
    col += tx * tx * m * (0.22 + 1.5 * face) * gain * flicker;
  }
  return col * uFilmOn;
}

vec3 sky(vec3 rd){
  float y = max(rd.y, 0.);
  vec3 c = mix(vec3(0.012, 0.02, 0.042), vec3(0.002, 0.003, 0.008), pow(y, 0.4));
  float ahead = pow(max(dot(normalize(rd.xz + 1e-5), vec2(0., 1.)), 0.), 2.);
  c += vec3(1., 0.5, 0.28) * uStrings * 0.6 * exp(-y * 7.) * (0.3 + 0.7 * ahead);
  vec2 sp = rd.xz / (abs(rd.y) + 0.35) * 38.;
  vec2 id = floor(sp);
  float star = step(0.985, hash(id)) * smoothstep(0.13, 0., length(fract(sp) - 0.5)) * smoothstep(0.02, 0.25, rd.y);
  c += vec3(0.8, 0.85, 1.) * star * (0.3 + 1.1 * uPiano * hash(id + 3.));
  return mix(c, vec3(0.05, 0.07, 0.11), uReverb * 0.45 * exp(-y * 6.));
}

vec3 above(vec3 ro, vec3 rd){
  vec3 lamp = LAMP + vec3(0., wave(LAMP.xz), 0.);
  vec3 col;
  if (rd.y < -0.002) {
    float t = ro.y / -rd.y;
    vec3 p = ro + rd * t;
    float e = 0.06 + t * 0.004;
    float h = wave(p.xz);
    vec3 n = normalize(vec3(h - wave(p.xz + vec2(e, 0.)), e, h - wave(p.xz + vec2(0., e))));
    n = normalize(mix(n, vec3(0., 1., 0.), smoothstep(30., 260., t) * 0.85));
    vec3 rf = reflect(rd, n);
    rf.y = abs(rf.y);
    float fr = 0.03 + 0.97 * pow(1. - max(dot(-rd, n), 0.), 5.);
    col = vec3(0.002, 0.007, 0.013) + sky(rf) * fr * 1.2;
    // The films are read off a calmer surface than the sky is, so a face stays a face.
    vec3 rff = reflect(rd, normalize(mix(n, vec3(0., 1., 0.), 0.74)));
    rff.y = abs(rff.y);
    col += films(p, rff, 17., 60., 0.5) * (0.5 + 0.5 * fr);
    vec3 toLamp = lamp + vec3(0., 0.5, 0.) - p;
    float near = 1. / (1. + 0.02 * dot(toLamp, toLamp));
    col += vec3(1., 0.7, 0.36) * uLit * (pow(max(dot(rf, normalize(toLamp)), 0.), 70.) * 2.2 * near + exp(-length(p.xz - lamp.xz) * 0.55) * 0.1);
    col = mix(col, sky(normalize(vec3(rd.x, 0.004, rd.z))), 1. - exp(-t * 0.006));
  } else col = sky(rd);
  float ang = acos(clamp(dot(rd, normalize(lamp - ro)), -1., 1.));
  col += vec3(1., 0.74, 0.4) * uLit * (exp(-ang * ang * 1400.) * 2.5 + exp(-ang * 30.) * 0.3);
  return col;
}

vec3 under(vec3 ro, vec3 rd){
  vec3 col = mix(vec3(0., 0.01, 0.018), vec3(0.008, 0.06, 0.09), smoothstep(-0.4, 0.9, rd.y));
  if (rd.y > 0.02) {
    float t = -ro.y / rd.y;
    vec2 s = (ro + rd * t).xz;
    float shimmer = noise(s * 0.6 + uTime * 0.3) * noise(s * 1.3 - uTime * 0.2);
    col += vec3(0.25, 0.5, 0.55) * pow(shimmer, 1.5) * 1.8 * exp(-t * 0.05) * (0.35 + uStrings);
  }
  vec3 wob = normalize(rd + vec3(sin(rd.y * 9. + uTime * 0.9), sin(rd.x * 7. + uTime * 0.7), 0.) * 0.012);
  col += films(ro, wob, ro.y + 1., 46., 0.9);
  vec2 sn = rd.xy / (abs(rd.z) + 0.4) * 26. + vec2(uTime * 0.25, uTime * 0.6);
  col += vec3(0.5, 0.7, 0.75) * step(0.992, hash(floor(sn))) * smoothstep(0.3, 0., length(fract(sn) - 0.5)) * 0.35;
  return col;
}

void main(){
  vec2 q = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  vec3 f = vec3(sin(uYaw) * cos(uPitch), sin(uPitch), cos(uYaw) * cos(uPitch));
  vec3 r = normalize(vec3(f.z, 0., -f.x));
  vec3 up = cross(f, r);
  vec3 rd = normalize(f * uFocal + r * q.x + up * q.y);
  vec3 ro = vec3(0., uCamY, 0.);
  vec3 col = uCamY > 0. ? above(ro, rd) : under(ro, rd);
  // Passing through the surface.
  col = mix(col, vec3(0.02, 0.1, 0.13), smoothstep(0.5, 0., abs(uCamY)) * 0.8);
  col *= smoothstep(0., 1., uLit);
  col = 1. - exp(-col * 1.7);
  col = pow(col, vec3(0.4545));
  col *= 1. - 0.28 * dot(q * 0.45, q * 0.45);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02;
  gl_FragColor = vec4(col, 1.);
}`;
