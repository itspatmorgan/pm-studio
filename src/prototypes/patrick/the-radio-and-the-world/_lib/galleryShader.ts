// A gallery you stand in. Two photographs of the same wall, lights on (`uRoom`) and off (`uNight`), are the far wall of a
// room; the camera stays where the photographer stood and turns its head (`uLook`), which is why a flat photograph holds up.
// A projector behind and above you throws the film onto a fixed screen on the bare wall, through the dust in the air.
// Distances are in metres: the wall is 5 away, 7.07 wide and 3.6 high; your eye is 1.5 up.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uZoom, uTime, uDay, uThrow, uLift, uHit, uSpin, uTurning, uSay, uStill, uPerc, uBass;
uniform sampler2D uRoom, uNight, uFilm, uWords;

const float WIDE = 7.07, HIGH = 3.6, FAR = 5., EYE = 1.5, FLOOR = 0.902, PHOTO = 16. / 9.;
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
  vec3 d = normalize(vec3(p * uZoom, 1.));
  float cp = cos(uLook.y), sp = sin(uLook.y), cy = cos(uLook.x), sy = sin(uLook.x);
  d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  vec3 eye = vec3(0., EYE, 0.);

  // Where this ray lands on the photograph's plane. Past its edges the wall, floor and ceiling carry on in the same paint.
  float tWall = FAR / d.z;
  vec3 onWall = eye + d * tWall;
  vec2 uv = vec2(onWall.x / WIDE + 0.5, FLOOR * (1. - onWall.y / HIGH));
  vec2 held = clamp(uv, 0.004, 0.996);
  // Nearer floor than the photograph shows repeats its last strip of concrete, there and back, so nothing streaks.
  if (uv.y > 1.) { float m = mod(uv.y - 1., 0.1); held.y = 0.996 - (m < 0.05 ? m : 0.1 - m); }
  // And where it really lands in the room, and which way that surface faces.
  float t = tWall;
  vec3 n = vec3(0., 0., -1.);
  if (d.y < 0. && -EYE / d.y < t) { t = -EYE / d.y; n = vec3(0., 1., 0.); }
  if (d.y > 0. && (HIGH - EYE) / d.y < t) { t = (HIGH - EYE) / d.y; n = vec3(0., -1., 0.); }
  if (abs(d.x) > 0.0001 && (WIDE * 0.5) / abs(d.x) < t) { t = (WIDE * 0.5) / abs(d.x); n = vec3(-sign(d.x), 0., 0.); }
  vec3 pos = eye + d * t;
  bool wall = n.z < -0.5;
  bool floor_ = n.y > 0.5;
  // The side walls and the ceiling are the same plaster as the wall's own edges, at their true height.
  if (abs(n.x) > 0.5) held = vec2(n.x > 0. ? 0.004 : 0.996, FLOOR * (1. - pos.y / HIGH) * 0.985 + 0.004);
  if (n.y < -0.5) held = vec2(held.x, 0.004);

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

  // Corners gather a little shadow, so the room reads as a room.
  float corner = exp(-(WIDE * 0.5 - abs(pos.x)) * 2.2) + (wall ? 0. : exp(-(FAR - pos.z) * 2.2) * (floor_ ? 0. : 1.));
  float shade = 1. - 0.16 * min(corner, 1.) - (wall || floor_ ? 0. : 0.05);
  // Floor nearer than the photograph shows: the same concrete, with grain that comes in gradually.
  if (floor_) shade *= 1. + 0.1 * smoothstep(1., 1.5, uv.y) * (noise(vec3(pos.xz * 9., 0.)) - 0.5);
  lit *= shade; night *= shade;
  vec3 col = mix(night, lit, uDay);

  // How bright the film is right now, taken at a few points. The screen sends that light out into the room: most straight
  // out from the wall, none along it, so the wall, the floor under it and the corners all agree.
  vec3 glow = (film(vec2(0.3, 0.3)) + film(vec2(0.7, 0.3)) + film(vec2(0.5, 0.5)) + film(vec2(0.3, 0.7)) + film(vec2(0.7, 0.7))) / 5.;
  vec3 toScreen = SCREEN - pos;
  float far2 = dot(toScreen, toScreen);
  vec3 toward = toScreen / sqrt(far2 + 0.0001);
  float falls = max(dot(n, toward), 0.) * max(toward.z, 0.);
  float halo = exp(-length(toScreen.xy / HALF) * 0.9);
  col += lit * glow * (0.16 * halo + 4.5 * falls / (1. + 0.5 * far2)) * power;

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
        // Now and then a mote catches the light.
        float mote = step(0.992, noise(sp * 34. + vec3(uTime * 0.11, -uTime * 0.07, uTime * 0.05)));
        beam += film(vec2(s.x, -s.y) * 0.5 + 0.5) * (dust + 14. * mote * move);
      }
    }
    col += beam * far_ / 18. * 0.15 * power * (1. - 0.7 * uDay);
  }

  col += uHit * lit * 0.12;
  // The lens: darker toward the corners of the frame, more so at night.
  col *= 1. - (0.1 + 0.3 * (1. - uDay)) * pow(length(p * vec2(1. / max(wide, 1.), 1.)) * 1.45, 2.4);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02 * (1. - uDay);
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
