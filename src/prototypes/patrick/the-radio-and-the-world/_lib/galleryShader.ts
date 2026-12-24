// A gallery you stand in. Two photographs of the same wall, lights on (`uRoom`) and off (`uNight`), are the far wall of a
// room; the camera stays where the photographer stood and turns its head (`uLook`), which is why a flat photograph holds up.
// A projector behind and above you throws the film onto a fixed screen on the bare wall, through the dust in the air.
// Distances are in metres: the wall is 5 away, 7.07 wide and 3.6 high; your eye is 1.5 up.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uTime, uDay, uThrow, uLift, uHit, uSpin, uTurning, uSay, uStill, uPerc, uBass;
uniform sampler2D uRoom, uNight, uFilm, uWords;

const float WIDE = 7.07, HIGH = 3.6, FAR = 5., EYE = 1.5, FLOOR = 0.905, PHOTO = 16. / 9.;
// The screen on the wall, and the projector's lens.
const vec3 SCREEN = vec3(1.8, 1.9, FAR);
const vec2 HALF = vec2(1.265, 0.95);
const vec3 LENS = vec3(0.7, 2.85, -3.2);

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float n = dot(i, vec3(1., 57., 113.));
  return mix(mix(mix(hash(vec2(n, 0.)), hash(vec2(n + 1., 0.)), f.x), mix(hash(vec2(n + 57., 0.)), hash(vec2(n + 58., 0.)), f.x), f.y),
             mix(mix(hash(vec2(n + 113., 0.)), hash(vec2(n + 114., 0.)), f.x), mix(hash(vec2(n + 170., 0.)), hash(vec2(n + 171., 0.)), f.x), f.y), f.z);
}

vec3 film(vec2 uv){
  vec3 c = texture2D(uFilm, clamp(uv, 0.003, 0.997)).rgb;
  return dot(c, vec3(0.3, 0.59, 0.11)) * vec3(1.08, 0.97, 0.82);
}

// What the projector is throwing at one point of its frame: the film, with the words burnt in low.
vec3 thrown(vec2 f, float weave){
  vec3 c = film(f + weave);
  float low = smoothstep(0.62, 0.86, f.y);
  float word = texture2D(uWords, vec2(f.x, (f.y - 0.7) / 0.25)).r * step(0.7, f.y) * step(f.y, 0.95);
  c *= 1. - 0.5 * low * uSay;
  c += vec3(1., 0.95, 0.84) * word * uSay;
  float lens = 1. - 0.3 * pow(length(f - 0.5) * 1.5, 3.);
  return c * lens;
}

void main(){
  float wide = uRes.x / uRes.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float zoom = 0.72 * clamp(1.25 / wide, 1., 1.7);
  vec3 d = normalize(vec3(p * zoom, 1.));
  float cp = cos(uLook.y), sp = sin(uLook.y), cy = cos(uLook.x), sy = sin(uLook.x);
  d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  vec3 eye = vec3(0., EYE, 0.);

  // Where this ray lands on the photograph's plane. Past its edges the wall, floor and ceiling carry on in the same paint.
  float tWall = FAR / d.z;
  vec3 onWall = eye + d * tWall;
  vec2 uv = vec2(onWall.x / WIDE + 0.5, FLOOR * (1. - onWall.y / HIGH));
  vec2 held = clamp(uv, 0.004, 0.996);
  // And where it really lands in the room.
  float t = tWall;
  if (d.y < 0.) t = min(t, -EYE / d.y);
  if (d.y > 0.) t = min(t, (HIGH - EYE) / d.y);
  if (abs(d.x) > 0.0001) t = min(t, (WIDE * 0.5) / abs(d.x));
  vec3 pos = eye + d * t;
  bool wall = t > tWall - 0.001;
  bool floor_ = pos.y < 0.002;

  float move = 1. - uStill;
  float tick = floor(uTime * 18.);
  float weave = (hash(vec2(tick, 1.)) - 0.5) * 0.003 * (1. + 2. * uPerc) * move;
  float flicker = 1. - (0.05 + 0.08 * uPerc) * hash(vec2(tick, 7.)) * move;
  float power = uThrow * flicker * (0.8 + 0.35 * uLift + 0.1 * uBass);

  vec3 lit = texture2D(uRoom, held).rgb;
  vec3 night = texture2D(uNight, held).rgb;

  // The record turns: a mark on its label, and a glint that goes round the grooves.
  vec2 disc = (uv - vec2(0.2433, 0.4947)) * vec2(PHOTO, 1.);
  float r = length(disc);
  if (wall && r < 0.052) {
    float a = atan(disc.y, disc.x) - uSpin;
    float label = smoothstep(0.0165, 0.015, r);
    float mark = smoothstep(0.0032, 0.0022, length(disc - 0.0095 * vec2(cos(uSpin), sin(uSpin))));
    float arc = smoothstep(0.0013, 0.0006, abs(r - 0.0118)) * step(0.2, sin(a + 2.));
    float ink = label * max(mark, arc * 0.7) * uTurning;
    lit *= 1. - 0.75 * ink; night *= 1. - 0.6 * ink;
    float glint = pow(max(0., cos(a * 2.)), 30.) * smoothstep(0.018, 0.024, r) * smoothstep(0.05, 0.044, r) * uTurning;
    lit += 0.07 * glint; night += 0.03 * glint;
  }

  vec3 col = mix(night, lit, uDay);
  // Floor nearer than the photograph shows: the same concrete, with a little grain.
  if (floor_ && uv.y > 1.) col *= 0.9 + 0.12 * noise(vec3(pos.xz * 9., 0.)) - 0.25 * smoothstep(4., 0.5, pos.z) * (1. - uDay);

  // How bright the film is right now, taken at a few points: that much light comes back off the screen into the room.
  vec3 glow = (film(vec2(0.3, 0.3)) + film(vec2(0.7, 0.3)) + film(vec2(0.5, 0.5)) + film(vec2(0.3, 0.7)) + film(vec2(0.7, 0.7))) / 5.;
  vec3 toScreen = SCREEN - pos;
  float reach = 1. / (1. + 0.35 * dot(toScreen, toScreen));
  col += lit * glow * reach * (wall ? 0.45 : 0.9) * power;

  // The film on the wall. It takes the wall's own surface.
  if (wall) {
    vec2 s = (pos.xy - SCREEN.xy) / HALF;
    vec2 e = abs(s) - 1.;
    float inside = 1. - smoothstep(-0.012, 0.008, max(e.x, e.y));
    vec2 f = vec2(s.x, -s.y) * 0.5 + 0.5;
    col = mix(col, col * (0.45 + 0.55 * uDay), inside * uThrow);
    col += lit * (thrown(f, weave) + 0.02) * inside * power * (1. - 0.6 * uDay);
    // The pilot light on the player keeps time with the bass.
    vec2 pilot = (uv - vec2(0.3135, 0.5095)) * vec2(PHOTO, 1.);
    col += vec3(1., 0.6, 0.25) * exp(-dot(pilot, pilot) / 0.0008) * 0.4 * uBass * uTurning;
  }
  // The polished floor gives the screen back, blurred.
  if (floor_) {
    vec3 up = vec3(d.x, -d.y, d.z);
    vec3 at = pos + up * ((FAR - pos.z) / up.z);
    vec2 s = (at.xy - SCREEN.xy) / HALF;
    float blur = 0.05 + 0.1 * (FAR - pos.z);
    float inside = smoothstep(1. + blur, 1. - blur, abs(s.x)) * smoothstep(1. + blur * 2., 1. - blur * 2., abs(s.y));
    col += glow * inside * 0.16 * power * (1. - 0.6 * uDay);
  }

  // The beam: wherever this line of sight crosses the light on its way from the lens to the screen, dust shows it.
  if (uThrow > 0.01) {
    vec3 beam = vec3(0.);
    float far_ = min(t, 9.);
    float jitter = hash(gl_FragCoord.xy + tick);
    for (int i = 0; i < 18; i++) {
      vec3 sp = eye + d * far_ * ((float(i) + jitter) / 18.);
      vec3 on = LENS + (sp - LENS) * ((FAR - LENS.z) / (sp.z - LENS.z));
      vec2 s = (on.xy - SCREEN.xy) / HALF;
      if (abs(s.x) < 1. && abs(s.y) < 1. && sp.z > LENS.z) {
        float dust = 0.35 + 0.9 * noise(sp * 2.6 + vec3(uTime * 0.05, -uTime * 0.03, 0.));
        beam += film(vec2(s.x, -s.y) * 0.5 + 0.5) * dust;
      }
    }
    col += beam * far_ / 18. * 0.15 * power * (1. - 0.7 * uDay);
  }

  col += uHit * lit * 0.12;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02 * (1. - uDay);
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
