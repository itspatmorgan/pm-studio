// A gallery you stand in. Two photographs of the same room from the same spot, lights on (`uRoom`) and at night
// (`uNight`), taken with a wide lens. The camera stays where the photographer stood and only turns its head (`uLook`),
// which is why a flat photograph holds up as a room. A projector behind and above you throws the film onto a screen on
// the bare half of the back wall, through the dust in the air.
// Places are given in the photograph (0 to 1 across and down) or in metres from your eye; the back wall is 7.1 away.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uZoom, uTime, uDay, uThrow, uLift, uSpin, uTurning, uSay, uStill, uBlinds, uSun, uWater;
// What the record's story asks of the room now, and what whoever is here has done to it.
// What the mixing desk leaves of the water: the light on it, how blue it is, and how far its movement has got.
uniform float uShine, uDeep, uTide;
uniform float uStory, uColour, uThrough, uRest, uLit, uNeon;
uniform vec2 uMobile, uWake;
uniform vec3 uHand;
uniform vec4 uDrop0, uDrop1, uDrop2, uDrop3;
uniform vec3 uLabel, uTint;
uniform sampler2D uRoom, uNight, uFilm, uWords, uTitle, uNoir;

const float PHOTO = 16. / 9.;
// Half of what the photograph's lens takes in, as tangents.
const vec2 LENS_TAKES = vec2(0.75, 0.421875);
const float FAR = 7.1, FLOOR_LINE = 0.741;
// The screen on the wall: its middle and half its size in the photograph, and the same in metres.
const vec2 MIDDLE = vec2(0.655, 0.42), HALF = vec2(0.1228, 0.164);
const vec3 SCREEN = vec3(1.651, 0.479, FAR);
const vec2 SIZE = vec2(1.308, 0.982);
const vec3 PROJECTOR = vec3(0.5, 1.7, -2.6);
const vec2 RECORD = vec2(0.36, 0.5233), PILOT = vec2(0.4405, 0.5);
const vec2 CANDLES = vec2(0.742, 0.72);
// How far down the wall the line is that shows how much of the record has played.
const float LINE = 0.632;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// Even grain with no pattern in it, different in every frame.
float grain(vec2 at, float t){
  vec3 p = fract(vec3(at.xyx) * vec3(0.1093, 0.1171, 0.0967) + fract(t * 7.13));
  p += dot(p, p.yzx + 31.7);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float n = dot(i, vec3(1., 57., 113.));
  return mix(mix(mix(hash(vec2(n, 0.)), hash(vec2(n + 1., 0.)), f.x), mix(hash(vec2(n + 57., 0.)), hash(vec2(n + 58., 0.)), f.x), f.y),
             mix(mix(hash(vec2(n + 113., 0.)), hash(vec2(n + 114., 0.)), f.x), mix(hash(vec2(n + 170., 0.)), hash(vec2(n + 171., 0.)), f.x), f.y), f.z);
}

// The room as a box, in metres from your eye, for light that comes in from behind you and falls across all of it.
const vec4 WALLS = vec4(-3.48, 3.355, -1.444, 2.157);
// Where a line of sight meets it, and how squarely light going this way strikes there.
vec3 meets(vec3 d, vec3 light, out float square){
  float back = FAR / d.z;
  float side = (d.x > 0. ? WALLS.y : WALLS.x) / d.x;
  float level = (d.y > 0. ? WALLS.w : WALLS.z) / d.y;
  square = light.z;
  if (side < back && side < level) { square = max(0., d.x > 0. ? light.x : -light.x); return d * side; }
  if (level < back) { square = max(0., d.y > 0. ? light.y : -light.y); return d * level; }
  return d * back;
}
float edge(float at, float half_, float soft){ return smoothstep(half_ + soft, half_ - soft, abs(at)); }

// Noir. The light in that room is painted, blinds and all; what is added here is only what would be moving in it.
// Smoke hanging in the projector's light: how much of it there is at one place, curling and drifting up very slowly.
float smoke(vec3 at){
  float t = uTime * (1. - uStill);
  vec3 q = at * vec3(1.3, 1., 1.) - vec3(t * 0.03, t * 0.055, 0.);
  float bend = 0.5 + 0.28 * sin(q.x * 2.1 + q.y * 1.3 + t * 0.05) + 0.2 * sin(q.y * 2.9 - q.z * 1.7 - t * 0.04);
  float a = noise(q * 1.7 + vec3(bend * 2.2, -bend * 1.4, t * 0.02));
  float b = noise(q * 4.3 + vec3(-bend * 2.6, bend * 2., t * 0.03));
  return smoothstep(0.4, 0.82, a * 0.68 + b * 0.32 + bend * 0.06);
}
// Ocean of Memories. Light that has come down through moving water: a net of bright lines where the ripples gather it.
float ripples(vec2 q, float t){
  vec2 cell = floor(q), f = fract(q);
  float near = 1.5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 h = vec2(hash(cell + o), hash(cell + o + 37.7));
    near = min(near, length(o + 0.5 + 0.42 * sin(t * (0.6 + 0.5 * h.yx) + 6.283 * h) - f));
  }
  return near;
}
float water(vec2 q, float t){
  q += 0.16 * vec2(sin(q.y * 1.9 + t * 0.5), cos(q.x * 1.6 - t * 0.42));
  float a = ripples(q * 1.35 + vec2(t * 0.05, 0.), t * 0.8);
  float b = ripples(vec2(q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8) * 1.75 - vec2(0., t * 0.06), t * 0.95 + 9.);
  return pow(min(1., min(a, b) * 1.45), 5.);
}

// A low sun through a window behind you, and a mobile hanging in its way: some of it card, some of it coloured glass.
vec3 hung(vec2 q, vec2 c, float r, float turn, vec3 tint){
  vec2 v = q - c;
  v.x /= max(0.16, abs(cos(turn)));
  return mix(vec3(1.), tint, smoothstep(r + 0.018, r - 0.018, length(v)));
}
float wire(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return 1. - 0.6 * smoothstep(0.016, 0.004, length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.))); }
vec3 sunlight(vec3 at, vec3 light, float close){
  vec2 q = at.xy - light.xy * ((at.z + 2.) / light.z) - vec2(0.98 + 0.4 * uStory, 1.02 + 0.55 * uStory);
  // The sun is off to one side, so the window falls across the room at a slant.
  q = vec2(q.x + q.y * 0.17, q.y - q.x * 0.075);
  float pane = edge(q.x, 1.95, 0.07) * edge(q.y, 1.12, 0.06) * (1. - 0.9 * edge(q.x - 0.65, 0.045, 0.045)) * (1. - 0.9 * edge(q.x + 0.65, 0.045, 0.045)) * (1. - 0.9 * edge(q.y - 0.3, 0.035, 0.04));
  if (pane < 0.001) return vec3(0.);
  // A tree outside puts loose leaf shadows in the light, thickest at one top corner. It hardly stirs.
  float stir = uTime * (1. - uStill);
  float dapple = 1.;
  if (close > 0.5) for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 root = vec2(2.15 - n * 0.62, 1.32 - 0.16 * mod(n, 2.));
    float lean = -2.45 + n * 0.2 + 0.035 * sin(stir * (0.29 + n * 0.05) + n * 2.);
    vec2 way = vec2(cos(lean), sin(lean));
    vec2 v = q - root;
    float along = dot(v, way), off = dot(v, vec2(-way.y, way.x)) - 0.09 * along * along;
    float reach = 1.25 - n * 0.17;
    if (along < -0.3 || along > reach + 0.35 || abs(off) > 0.42) continue;
    dapple *= 1. - 0.45 * smoothstep(0.03, 0.006, abs(off)) * step(0., along) * smoothstep(reach, reach - 0.2, along);
    for (int k = 0; k < 9; k++) {
      float m = float(k);
      float hand = mod(m, 2.) * 2. - 1.;
      float tilt = hand * (0.62 + 0.25 * hash(vec2(n, m))) + 0.07 * sin(stir * 0.6 + m * 1.7 + n);
      vec2 leaf = vec2(along - (m + 0.6) / 9. * reach, off);
      leaf = vec2(cos(tilt) * leaf.x + sin(tilt) * leaf.y, -sin(tilt) * leaf.x + cos(tilt) * leaf.y);
      float long_ = 0.15 + 0.05 * hash(vec2(m, n + 4.));
      float x = (leaf.x - long_) / long_;
      float broad = 0.05 * (1. - x * x);
      dapple *= 1. - 0.5 * smoothstep(0.022, -0.022, abs(leaf.y) - broad) * step(abs(x), 1.);
    }
  }
  float falloff = 1. - 0.3 * dot(q / vec2(1.95, 1.12), q / vec2(1.95, 1.12)) * 0.5;
  vec3 c = vec3(pane * dapple * falloff);
  if (close > 0.5) {
    vec2 m = at.xy - light.xy * ((at.z - 5.2) / light.z);
    float t = uTime * (1. - uStill) + 6.;
    float a = 0.75 * sin(t * 0.083) + 0.2 * sin(t * 0.17) + uMobile.x, b = 0.9 * sin(t * 0.11 + 2.) - uMobile.x * 1.4, g = t * 0.13 + uMobile.y;
    vec2 top = vec2(-1.15, 1.42);
    m = top + (m - top) / 1.3;
    vec2 l = top + vec2(-cos(a) * 0.86, -0.05), k = top + vec2(cos(a) * 0.72, 0.03);
    vec2 yolk = l - vec2(0., 0.62), arm = k - vec2(0., 0.24);
    vec2 n = arm + vec2(-cos(b) * 0.44, -0.03), o = arm + vec2(cos(b) * 0.4, 0.02);
    vec2 red = n - vec2(0., 0.56), low = o - vec2(0., 0.2);
    vec2 u = low + vec2(-cos(g) * 0.25, 0.015), w = low + vec2(cos(g) * 0.23, -0.015);
    vec2 blue = u - vec2(0., 0.33), dot_ = w - vec2(0., 0.2);
    float wires = wire(m, top + vec2(0., 1.2), top) * wire(m, l, k) * wire(m, l, yolk + vec2(0., 0.25)) * wire(m, k, arm) * wire(m, n, o) * wire(m, n, red + vec2(0., 0.17)) * wire(m, o, low) * wire(m, u, w) * wire(m, u, blue + vec2(0., 0.14)) * wire(m, w, dot_ + vec2(0., 0.09));
    c *= wires;
    c *= hung(m, yolk, 0.25, t * 0.09 + uMobile.y * 0.7, vec3(0.98, 0.66, 0.04));
    c *= hung(m, red, 0.17, t * 0.14 + 0.6 - uMobile.y, vec3(0.95, 0.16, 0.08));
    c *= hung(m, blue, 0.14, g * 1.3 + 0.7, vec3(0.12, 0.36, 0.95));
    c *= hung(m, dot_, 0.09, g * 1.9, vec3(0.14));
    c *= hung(m, top - vec2(0., 0.3), 0.12, a * 2.3 + 1., vec3(0.14));
  }
  return c;
}

// A ring running out across the water from where it was touched: which way it bends the light there, and how bright it is.
vec3 ring(vec2 uv, vec4 drop){
  if (drop.w <= 0. || drop.z > 5.) return vec3(0.);
  vec2 v = (uv - drop.xy) * vec2(PHOTO, 1.);
  float r = length(v) + 1e-4;
  float front = r * 13. - drop.z * 1.9;
  float wave = cos(front * 3.6) * exp(-front * front * 0.75) * exp(-drop.z * 0.75) * drop.w;
  return vec3(v / r * wave, max(0., wave));
}
// How dark a candle's corner is once it is out: what is left there is the colour of the rest of the room.
vec3 snuffed(vec3 c, float near){
  vec3 cold = min(c, vec3(0.96, 0.98, 1.06) * min(c.b, 0.34));
  return mix(c, cold, near * (1. - uLit));
}

vec3 film(vec2 uv){
  vec3 c = texture2D(uFilm, clamp(uv, 0.003, 0.997)).rgb;
  return mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, uColour) * uTint;
}

// What the projector is throwing at one point of its frame: the film, with the words burnt in low.
vec3 thrown(vec2 f, float weave){
  vec3 c = film(f + weave);
  // Its brightest frames would burn out on a white wall, so they are held back as the film stock would.
  c *= 1. - 0.34 * smoothstep(0.35, 1., dot(c, vec3(0.3, 0.59, 0.11)));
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

  vec3 lit = texture2D(uRoom, held).rgb;
  vec3 night = texture2D(uNight, held).rgb;
  // The candles in the corner: their warm light wavers a little, as flames do. Only what they light moves.
  vec2 flame = (uv - CANDLES) * vec2(PHOTO, 1.);
  float corner = smoothstep(0.03, 0., dot(flame * vec2(1., 0.8), flame * vec2(1., 0.8)) - 0.02);
  night = snuffed(night, corner);
  float warm = smoothstep(0.02, 0.14, night.r - night.b) * exp(-dot(flame, flame) / 0.05);
  float waver = noise(vec3(uTime * 1.7, 3., 0.)) * 0.6 + noise(vec3(uTime * 5.3, 7., 0.)) * 0.4 - 0.5;
  night *= 1. + warm * waver * 0.09 * move;

  float tick = floor(uTime * 18.);
  float weave = (hash(vec2(tick, 1.)) - 0.5) * 0.002 * move;
  float flicker = 1. - 0.04 * hash(vec2(tick, 7.)) * move;
  float power = uThrow * flicker * (0.86 + 0.14 * uLift);

  // The record turns. What is printed on the label goes round with it: a block of small type and a title line.
  // The sheen on the grooves stays where the light is, as it does on a real record, and only trembles with the warp.
  vec2 disc = (uv - RECORD) * vec2(PHOTO, 1.);
  float r = length(disc);
  vec3 noirInk = vec3(1.);
  if (r < 0.03) {
    float a = atan(disc.y, disc.x);
    float label = smoothstep(0.0094, 0.0084, r) * smoothstep(0.0012, 0.002, r);
    vec2 turned = vec2(cos(uSpin) * disc.x + sin(uSpin) * disc.y, -sin(uSpin) * disc.x + cos(uSpin) * disc.y);
    float block = smoothstep(0.0022, 0.0014, abs(turned.x - 0.0048)) * smoothstep(0.0034, 0.0026, abs(turned.y));
    float line = smoothstep(0.0008, 0.0003, abs(turned.y + 0.0046)) * smoothstep(0.0052, 0.0044, abs(turned.x));
    float ink = label * max(block * 0.8, line * 0.6) * uTurning;
    vec3 dyed = mix(vec3(1.), uLabel, smoothstep(0.0094, 0.0084, r) * uTurning);
    lit *= dyed; night *= dyed; noirInk = dyed;
    lit *= 1. - 0.6 * ink; night *= 1. - 0.5 * ink; noirInk *= 1. - 0.5 * ink;
    float grooves = smoothstep(0.011, 0.013, r) * smoothstep(0.0265, 0.0245, r);
    float sheen = pow(max(0., cos(a - 2.3)), 14.) + 0.6 * pow(max(0., cos(a + 0.9)), 20.);
    float warp = 1. + 0.5 * sin(uSpin + r * 400.);
    lit += 0.07 * sheen * grooves * warp * uTurning; night += 0.03 * sheen * grooves * warp * uTurning;
  }

  vec3 col = mix(night, lit, uDay);
  // The end of a sunny day: the room itself in warm shade, and the sun lying across it.
  if (uSun > 0.001) {
    vec3 low = normalize(vec3(-0.31, -0.1, 1.));
    float square;
    vec3 at = meets(d, low, square);
    // Through the song it goes down: the light climbs the wall and reddens, and then it is evening.
    float dusk = smoothstep(0.45, 1., uStory);
    vec3 shade = mix(lit * vec3(0.34, 0.275, 0.27), night * vec3(0.46, 0.39, 0.45), dusk);
    float up = 1. - smoothstep(0.72, 1., uStory);
    vec3 gold = shade;
    if (up > 0.) gold += lit * mix(vec3(1., 0.68, 0.38), vec3(1., 0.4, 0.2), smoothstep(0.2, 0.9, uStory)) * sunlight(at, low, 1.) * square * 0.86 * up;
    col = mix(col, gold, uSun);
  }
  // A wet night, late.
  if (uBlinds > 0.001) {
    float t = uTime * move;
    // Water runs down the window on the right and bends what is behind it.
    vec2 pane = vec2((uv.x - 0.8735) / 0.0235, (uv.y - 0.215) / 0.51);
    float glass = smoothstep(0., 0.06, pane.x) * smoothstep(1., 0.94, pane.x) * smoothstep(0., 0.03, pane.y) * smoothstep(1., 0.97, pane.y);
    float lane = floor(pane.x * 7.);
    float speed = 0.05 + 0.13 * hash(vec2(lane, 3.));
    float bead = noise(vec3(pane.x * 16., pane.y * 34. - t * speed * 34., lane));
    float film_ = noise(vec3(pane.x * 6., pane.y * 9. - t * 0.5, 2.));
    vec2 bent = vec2((bead - 0.5) * 0.0042 + (film_ - 0.5) * 0.003, (bead - 0.5) * 0.012) * glass;
    vec3 noir = snuffed(texture2D(uNoir, clamp(uv + bent, 0.003, 0.997)).rgb, corner) * noirInk;
    noir += vec3(0.5, 0.14, 0.13) * glass * smoothstep(0.72, 0.9, bead) * 0.35;
    noir *= 1. + warm * waver * 0.1 * move;

    // The neon hums. Every so often the tube catches, as an old one does.
    float bout = mod(t + 9., 27.);
    float faulty = step(bout, 0.9) * step(0.55, hash(vec2(floor(t * 11.), 5.)));
    float neon = (1. + 0.03 * sin(t * 37.) * sin(t * 2.3) - 0.5 * faulty) * uNeon * mix(0.12, 1., uStory);
    float red = smoothstep(0.03, 0.2, noir.r - max(noir.g, noir.b) * 1.12) * smoothstep(0.79, 0.835, uv.x) * step(uv.y, 0.745)
      + smoothstep(0.02, 0.12, noir.r - noir.g * 1.4) * smoothstep(0.868, 0.878, uv.x) * step(0.745, uv.y);
    noir *= 1. + min(red, 1.) * (neon * 1.12 - 1.);
    // Where the song empties out the streetlight goes too, and there is only the film and the candles.
    noir *= mix(0.3, 1., max(uStory, clamp(warm * 1.5, 0., 1.)));

    // The smoke is in the projector's beam, below. Elsewhere there is only a trace of it, catching the neon by the window.
    float drift = smoke(vec3(d.xy / d.z * 5., 5.));
    vec2 by = (uv - vec2(0.86, 0.42)) * vec2(PHOTO, 1.);
    noir += vec3(0.2, 0.03, 0.03) * drift * exp(-dot(by, by) / 0.03) * neon * 0.5;
    col = mix(col, noir, uBlinds);
  }
  // Under the water: the room goes blue and green, the candles stay warm, and rippling light moves over all of it.
  if (uWater > 0.001) {
    float t = uTide * move;
    vec3 down = normalize(vec3(0.22, -0.72, 0.62));
    float square;
    vec3 at = meets(d, down, square);
    vec2 q = at.xz - down.xz / down.y * at.y;
    vec3 rings = ring(uv, uDrop0) + ring(uv, uDrop1) + ring(uv, uDrop2) + ring(uv, uDrop3);
    q += rings.xy * 0.5;
    vec2 behind = abs((uv - MIDDLE) / HALF) - 1.;
    float clear_ = smoothstep(-0.05, 0.12, max(behind.x, behind.y));
    // Long swells pass over the smaller ripples, so it comes and goes the way the sea does.
    float swell = 0.62 + 0.38 * sin(at.x * 0.75 + at.z * 0.3 - t * 0.55) * sin(t * 0.21 + 1.);
    vec3 deep = mix(night * vec3(0.16, 0.42, 0.6) + lit * vec3(0., 0.012, 0.024), night * 0.85, clamp((night.r - night.b) * 3.2, 0., 1.) * exp(-dot(flame, flame) / 0.03));
    float shine = clear_ > 0. ? water(q * 1.05, t) * (0.25 + square) * swell * clear_ * (1. - 0.75 * warm) : 0.;
    shine = shine * mix(0.12, 1.08, uStory) * uShine + rings.z * 0.3 * clear_;
    // Shallow and bright in the choruses, a long way down where the song stops.
    deep = mix(deep * mix(vec3(0.34, 0.4, 0.5), vec3(1.08), uStory) * mix(0.3, 1., uDeep), deep, clamp(warm * 1.5, 0., 1.));
    vec3 through = mix(vec3(0.12, 0.6, 0.9), vec3(0.34, 0.86, 0.9), uStory);
    col = mix(col, deep + lit * through * shine * 0.95, uWater * (1. - uDay));
  }
  float dark = 1. - 0.6 * uDay;

  // How bright the film is right now, taken at a few points. That light comes back off the screen onto everything
  // in the room, most onto what is nearest it.
  vec3 glow = (film(vec2(0.3, 0.3)) + film(vec2(0.7, 0.3)) + film(vec2(0.5, 0.5)) + film(vec2(0.3, 0.7)) + film(vec2(0.7, 0.7))) / 5.;
  vec2 from = (uv - MIDDLE) * vec2(PHOTO, 1.);
  col += lit * glow * (0.5 / (1. + 9. * dot(from, from))) * power * dark;

  // The film on the wall. It takes the wall's own surface.
  vec2 s = (uv - MIDDLE) / HALF;
  vec2 e = abs(s) - 1.;
  // Before any record is on, the room's name is lettered on that wall, as in a gallery. It goes when the lights do.
  float lettering = texture2D(uTitle, clamp(s * 0.5 + 0.5, 0., 1.)).r * step(max(e.x, e.y), 0.);
  col *= 1. - 0.82 * lettering * smoothstep(0.55, 1., uDay) * (1. - uThrow);
  float inside = 1. - smoothstep(-0.012, 0.008, max(e.x, e.y));
  col = mix(col, col * (0.45 + 0.55 * uDay) * (1. - 0.45 * uSun), inside * uThrow);
  col += lit * (thrown(s * 0.5 + 0.5, weave) + 0.02) * inside * power * dark;

  // The polished floor gives the screen back, blurred, and more faintly the nearer it comes to you.
  if (uv.y > FLOOR_LINE) {
    float below = uv.y - FLOOR_LINE;
    vec2 m = (vec2(uv.x, FLOOR_LINE - below) - MIDDLE) / HALF;
    float blur = 0.08 + below * 2.4;
    float mirrored = smoothstep(1. + blur, 1. - blur, abs(m.x)) * smoothstep(1. + blur * 1.6, 1. - blur * 1.6, abs(m.y));
    // A rug takes the light but gives no reflection.
    float polished = 1. - 0.85 * smoothstep(0.06, 0.16, lit.r - lit.b);
    col += lit * glow * mirrored * 0.75 * polished * power * dark;
  }

  // How much has played: a line that belongs to the room. Water in one, neon in another, and
  // a crayon line with a bead on it in the last.
  if (uRest > 0.002 && abs(s.x) < 1.06 && abs(uv.y - LINE) < 0.03) {
    float along = s.x * 0.5 + 0.5, fine = uZoom / uRes.y / (2. * LENS_TAKES.y);
    float t = uTime * move;
    float done = smoothstep(fine, -fine, (along - uThrough) * HALF.x * 2. * PHOTO);
    float on_ = step(abs(s.x), 1.);
    float swell = (0.0017 * sin(s.x * 34. - t * 1.9) + 0.0009 * sin(s.x * 61. + t * 1.3)) * done * smoothstep(0., 0.08, uThrough - along);
    float rough = (noise(vec3(s.x * 60., 1., 4.)) - 0.5) * 0.0011;
    float y = uv.y - LINE - swell * uWater - rough * uSun;
    float thin = smoothstep(1.5 * fine, 0.4 * fine, abs(y)) * on_;
    vec2 head = vec2((along - uThrough) * HALF.x * 2. * PHOTO, y);
    float bead = length(head);
    vec3 line = vec3(0.6, 0.95, 1.) * (thin * mix(0.2, 0.85, done) + exp(-abs(y) * 260.) * done * on_ * 0.14 + exp(-bead * bead / 0.00004) * 0.7) * uWater;
    line += (vec3(1., 0.62, 0.52) * thin * done + vec3(1., 0.12, 0.09) * (exp(-abs(y) * 190.) * done * 0.55 * on_ + thin * 0.12 + exp(-bead * bead / 0.0002) * 0.5)) * uBlinds * uNeon;
    float crayon = smoothstep(2.6 * fine, 1.1 * fine, abs(y)) * on_ * mix(0.22, 0.85, done) * (0.7 + 0.5 * noise(vec3(uv * 900., 2.)));
    line += (vec3(1., 0.74, 0.22) * crayon) * uSun;
    float ball = smoothstep(0.0062, 0.0062 - 2. * fine, bead) * uSun * uRest;
    // The dried grasses stand in front of that wall, so the line passes behind them.
    float bare = smoothstep(0.125, 0.095, lit.r - lit.b);
    col += line * uRest * 0.8 * bare;
    col = mix(col, vec3(0.85, 0.2, 0.13) * (0.55 + 0.5 * smoothstep(0.006, -0.004, head.x + head.y)), ball);
  }

  // The pilot light on the player is on while the record turns.
  vec2 pilot = (uv - PILOT) * vec2(PHOTO, 1.);
  col += vec3(1., 0.6, 0.25) * exp(-dot(pilot, pilot) / 0.00025) * 0.3 * uTurning;

  // The beam: wherever this line of sight crosses the light on its way from the lens to the screen, dust shows it.
  if (uThrow > 0.01) {
    vec3 beam = vec3(0.);
    float far_ = min(FAR / d.z, 9.);
    // A hand in the light parts what is hanging there and drags some of it along.
    vec2 hand = (uv - uHand.xy) * vec2(PHOTO, 1.);
    float close_ = uHand.z * exp(-dot(hand, hand) / 0.011);
    vec2 parted = (hand * vec2(1., -1.) * 1.5 + vec2(uWake.x, -uWake.y)) * close_;
    float jitter = grain(gl_FragCoord.xy, move * uTime);
    for (int i = 0; i < 14; i++) {
      vec3 at = d * far_ * ((float(i) + jitter) / 14.);
      vec3 air = at - vec3(parted, 0.) * at.z;
      vec3 on = PROJECTOR + (at - PROJECTOR) * ((FAR - PROJECTOR.z) / (at.z - PROJECTOR.z));
      vec2 b = (on.xy - SCREEN.xy) / SIZE;
      if (abs(b.x) < 1. && abs(b.y) < 1.) {
        float dust = uBlinds > 0.5 ? 0.12 + 3.4 * smoke(air) : 0.35 + 0.9 * noise(air * 2.6 + vec3(uTime * 0.05, -uTime * 0.03, 0.));
        // Now and then a mote catches the light.
        float mote = step(0.992, noise(at * 34. + vec3(uTime * 0.11, -uTime * 0.07, uTime * 0.05)));
        beam += film(vec2(b.x, -b.y) * 0.5 + 0.5) * (dust + 14. * mote * move);
      }
    }
    col += beam * far_ / 14. * 0.11 * power * dark * (1. - 0.55 * close_) * (1. - 0.6 * uSun);
  }

  // The lens: darker toward the corners of the frame, more so at night.
  col *= 1. - (0.08 + 0.26 * (1. - uDay)) * pow(length(p * vec2(1. / max(wide, 1.), 1.)) * 1.45, 2.4);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * (0.02 + 0.025 * uBlinds) * (1. - uDay);
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
