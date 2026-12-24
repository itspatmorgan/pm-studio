// A gallery you stand in. Two photographs of the same room from the same spot, lights on (`uRoom`) and at night
// (`uNight`), taken with a wide lens. The camera stays where the photographer stood and only turns its head (`uLook`),
// which is why a flat photograph holds up as a room. A projector behind and above you throws the film onto a screen on
// the bare half of the back wall, through the dust in the air.
// Places are given in the photograph (0 to 1 across and down) or in metres from your eye; the back wall is 7.1 away.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uZoom, uTime, uDay, uThrow, uLift, uHit, uSpin, uTurning, uSay, uStill, uPerc, uBass;
uniform sampler2D uRoom, uNight, uFilm, uWords;

const float PHOTO = 16. / 9.;
// Half of what the photograph's lens takes in, as tangents.
const vec2 LENS_TAKES = vec2(0.75, 0.421875);
const float FAR = 7.1, FLOOR_LINE = 0.741;
// The screen on the wall: its middle and half its size in the photograph, and the same in metres.
const vec2 MIDDLE = vec2(0.662, 0.423), HALF = vec2(0.1228, 0.164);
const vec3 SCREEN = vec3(1.725, 0.461, FAR);
const vec2 SIZE = vec2(1.308, 0.982);
const vec3 PROJECTOR = vec3(0.5, 1.7, -2.6);
const vec2 RECORD = vec2(0.36, 0.521), PILOT = vec2(0.4405, 0.5);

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
  return c * (1. - 0.3 * pow(length(f - 0.5) * 1.5, 3.));
}

void main(){
  float wide = uRes.x / uRes.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 d = normalize(vec3(p * uZoom, 1.));
  float cp = cos(uLook.y), sp = sin(uLook.y), cy = cos(uLook.x), sy = sin(uLook.x);
  d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);

  // Where this line of sight falls in the photograph.
  vec2 uv = vec2(0.5 + d.x / d.z / (2. * LENS_TAKES.x), 0.5 - d.y / d.z / (2. * LENS_TAKES.y));
  vec2 held = clamp(uv, 0.003, 0.997);
  float move = 1. - uStill;

  // The olive tree stirs: its leaves shift a little, in gusts, as if a door were open somewhere.
  vec2 crown = (uv - vec2(0.193, 0.43)) / vec2(0.1, 0.155);
  float tree = smoothstep(1., 0.45, length(crown)) * move;
  float gust = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 0.21) * sin(uTime * 0.13 + 1.), 2.);
  vec2 stir = vec2(noise(vec3(uv * 46., uTime * 0.7)) - 0.5, noise(vec3(uv * 46. + 9., uTime * 0.6)) - 0.5) * 0.004;
  stir.x += sin(uTime * 0.8 + uv.y * 11.) * 0.0014;
  held += stir * tree * gust;

  vec3 lit = texture2D(uRoom, held).rgb;
  vec3 night = texture2D(uNight, held).rgb;
  // Clouds cross the moon: whatever it lights, on the floor and in the skylight and the window, dims and comes back.
  float moonlit = smoothstep(0.09, 0.3, dot(night, vec3(0.3, 0.59, 0.11))) * smoothstep(0.01, 0.07, night.b - night.r);
  float cloud = noise(vec3(uv.x * 2.2 - uTime * 0.025, uv.y * 2.2, uTime * 0.03));
  night *= 1. + moonlit * (cloud - 0.6) * 0.95 * move;

  float tick = floor(uTime * 18.);
  float weave = (hash(vec2(tick, 1.)) - 0.5) * 0.003 * (1. + 2. * uPerc) * move;
  float flicker = 1. - (0.05 + 0.08 * uPerc) * hash(vec2(tick, 7.)) * move;
  float power = uThrow * flicker * (0.8 + 0.35 * uLift + 0.1 * uBass);

  // The record turns: a mark on its label, and a glint that goes round the grooves.
  vec2 disc = (uv - RECORD) * vec2(PHOTO, 1.);
  float r = length(disc);
  if (r < 0.03) {
    float a = atan(disc.y, disc.x) - uSpin;
    float label = smoothstep(0.0098, 0.0088, r);
    float mark = smoothstep(0.002, 0.0013, length(disc - 0.0056 * vec2(cos(uSpin), sin(uSpin))));
    float arc = smoothstep(0.0009, 0.0004, abs(r - 0.007)) * step(0.2, sin(a + 2.));
    float ink = label * max(mark, arc * 0.7) * uTurning;
    lit *= 1. - 0.75 * ink; night *= 1. - 0.6 * ink;
    float glint = pow(max(0., cos(a * 2.)), 30.) * smoothstep(0.011, 0.014, r) * smoothstep(0.028, 0.025, r) * uTurning;
    lit += 0.08 * glint; night += 0.035 * glint;
  }

  vec3 col = mix(night, lit, uDay);
  float dark = 1. - 0.6 * uDay;

  // How bright the film is right now, taken at a few points. That light comes back off the screen onto everything
  // in the room, most onto what is nearest it.
  vec3 glow = (film(vec2(0.3, 0.3)) + film(vec2(0.7, 0.3)) + film(vec2(0.5, 0.5)) + film(vec2(0.3, 0.7)) + film(vec2(0.7, 0.7))) / 5.;
  vec2 from = (uv - MIDDLE) * vec2(PHOTO, 1.);
  col += lit * glow * (0.5 / (1. + 9. * dot(from, from))) * power * dark;

  // The film on the wall. It takes the wall's own surface.
  vec2 s = (uv - MIDDLE) / HALF;
  vec2 e = abs(s) - 1.;
  float inside = 1. - smoothstep(-0.012, 0.008, max(e.x, e.y));
  col = mix(col, col * (0.45 + 0.55 * uDay), inside * uThrow);
  col += lit * (thrown(s * 0.5 + 0.5, weave) + 0.02) * inside * power * dark;

  // The polished floor gives the screen back, blurred, and more faintly the nearer it comes to you.
  if (uv.y > FLOOR_LINE) {
    float below = uv.y - FLOOR_LINE;
    vec2 m = (vec2(uv.x, FLOOR_LINE - below) - MIDDLE) / HALF;
    float blur = 0.08 + below * 2.4;
    float mirrored = smoothstep(1. + blur, 1. - blur, abs(m.x)) * smoothstep(1. + blur * 1.6, 1. - blur * 1.6, abs(m.y));
    col += lit * glow * mirrored * 0.75 * power * dark;
  }

  // The pilot light on the player keeps time with the bass.
  vec2 pilot = (uv - PILOT) * vec2(PHOTO, 1.);
  col += vec3(1., 0.6, 0.25) * exp(-dot(pilot, pilot) / 0.00025) * 0.5 * uBass * uTurning;

  // The beam: wherever this line of sight crosses the light on its way from the lens to the screen, dust shows it.
  if (uThrow > 0.01) {
    vec3 beam = vec3(0.);
    float far_ = min(FAR / d.z, 9.);
    float jitter = hash(gl_FragCoord.xy + tick);
    for (int i = 0; i < 18; i++) {
      vec3 at = d * far_ * ((float(i) + jitter) / 18.);
      vec3 on = PROJECTOR + (at - PROJECTOR) * ((FAR - PROJECTOR.z) / (at.z - PROJECTOR.z));
      vec2 b = (on.xy - SCREEN.xy) / SIZE;
      if (abs(b.x) < 1. && abs(b.y) < 1.) {
        float dust = 0.35 + 0.9 * noise(at * 2.6 + vec3(uTime * 0.05, -uTime * 0.03, 0.));
        // Now and then a mote catches the light.
        float mote = step(0.992, noise(at * 34. + vec3(uTime * 0.11, -uTime * 0.07, uTime * 0.05)));
        beam += film(vec2(b.x, -b.y) * 0.5 + 0.5) * (dust + 14. * mote * move);
      }
    }
    col += beam * far_ / 18. * 0.11 * power * dark;
  }

  col += uHit * lit * 0.1;
  // The lens: darker toward the corners of the frame, more so at night.
  col *= 1. - (0.08 + 0.26 * (1. - uDay)) * pow(length(p * vec2(1. / max(wide, 1.), 1.)) * 1.45, 2.4);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02 * (1. - uDay);
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
