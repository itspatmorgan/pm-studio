// A gallery you stand in. Two photographs of the same room from the same spot, lights on (`uRoom`) and at night
// (`uNight`), taken with a wide lens. The camera stays where the photographer stood and only turns its head (`uLook`),
// which is why a flat photograph holds up as a room. A projector behind and above you throws the film onto a screen on
// the bare half of the back wall, through the dust in the air.
// Places are given in the photograph (0 to 1 across and down) or in metres from your eye; the back wall is 7.1 away.
export const GALLERY = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uZoom, uTime, uDay, uThrow, uSpin, uTurning, uSay, uUnder, uDark, uStill, uBlinds, uSun, uWater;
// What the mixing desk's faders are holding up, each 1 while its instrument plays in full and up to a third more. They are
// the only thing that changes the room while a record plays. Of the water: the light on it, how clear it is, and how far
// its movement has got. Of the night: the neon, the streetlight and the rain. Of the end of the day: how high the sun is,
// the mobile and the leaves. The rain, the mobile and the leaves come with how far they have moved.
uniform float uGlow, uStreet, uSunUp;
uniform vec2 uRain, uHung, uLeaves;
uniform float uShine, uDeep, uTide;
// How strong the current is, how thick the air, and the mixing desk itself: its corner and its size in pixels, and how
// much of it is showing.
uniform float uDrift, uAir, uDeskOn;
// How far the skylight is open: 1 as it is, 0 shut, 2 wide.
uniform float uSky;
uniform vec4 uDesk;
// Choosing a record: how far the sleeves are up on the wall, and each one's place, half its height, and how far it is
// lifted off its ledge. Their covers and lettering are side by side in one picture.
uniform float uChoose, uBeside, uBehind;
// The ledge under a row of them is one piece of oak: its middle, half a sleeve's height, and half its length against that.
uniform vec4 uSleeve0, uSleeve1, uSleeve2, uSleeve3, uShown, uLedge;
uniform vec3 uLabel0, uLabel1, uLabel2, uLabel3;
uniform sampler2D uSleeves;
// How far each sleeve is swung round to show that it has a back, and whether its record is still in it.
uniform vec4 uSwing, uFull;
// Two records in the air, one coming and one going: where each is, its size and how far it stands off the wall; and how
// far it has yet to turn, the edge it is still behind, and whether it is there at all. And whether one lies on the platter.
uniform vec4 uFly0, uFly1;
uniform vec3 uFlight0, uFlight1, uFlyInk0, uFlyInk1;
uniform float uAboard;
uniform float uColour, uRest, uLit, uNeon;
// Which way the tonearm points, and how far from the middle of the record its needle is.
uniform float uArm, uNeedle;
uniform vec2 uMobile, uWake;
uniform vec3 uHand;
uniform vec4 uDrop0, uDrop1, uDrop2, uDrop3;
uniform vec3 uLabel, uTint;
// Where the record takes you: how it gets there (0 a tide, 1 headlights, 2 a flare), how far the tide is in over the floor,
// how far the walls have turned, whether the neon has caught, and its pictures, four in one (_lib/place.ts). Then how far the
// day has gone down there, how many of the lights are on over the water, and how long there have been fireworks.
uniform float uBy, uFlood, uTurned, uCaught;
uniform vec3 uDusk;
// What goes on outside the office while the song plays: how far across another car is, or below 0, how bright a parked one's
// lights are, who is standing in them (0 her, 1 him), and whether the sign has power.
uniform vec4 uPasses;
uniform sampler2D uPlace;
uniform sampler2D uRoom, uNight, uFilm, uWords, uTitle;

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
// The tonearm: what it turns on, from the middle of the record, and how long it is.
const vec2 PIVOT = vec2(0.042, -0.0245);
const float ARM = 0.0502, RIM = 0.0279;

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
// Which wall that is: 0 the back, 1 the left, 2 the right, 3 the ceiling and 4 the floor.
float wallOf(vec3 d){
  float back = FAR / d.z;
  float side = (d.x > 0. ? WALLS.y : WALLS.x) / d.x;
  float level = (d.y > 0. ? WALLS.w : WALLS.z) / d.y;
  if (side < back && side < level) return d.x > 0. ? 2. : 1.;
  if (level < back) return d.y > 0. ? 3. : 4.;
  return 0.;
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
float indoors_ = 1.;
// How far down the sun has gone: from high and gold to low and red.
float sunk(){ return clamp(0.95 * (1.05 - uSunUp), -0.2, 1.); }
vec3 sunlight(vec3 at, vec3 light, float close){
  float down = sunk();
  vec2 q = at.xy - light.xy * ((at.z + 2.) / light.z) - vec2(0.98 + 0.4 * down, 1.02 + 0.55 * down);
  // The sun is off to one side, so the window falls across the room at a slant.
  q = vec2(q.x + q.y * 0.17, q.y - q.x * 0.075);
  // Out of doors there is no window for it to come through.
  float pane = mix(1., edge(q.x, 1.95, 0.07) * edge(q.y, 1.12, 0.06) * (1. - 0.9 * edge(q.x - 0.65, 0.045, 0.045)) * (1. - 0.9 * edge(q.x + 0.65, 0.045, 0.045)) * (1. - 0.9 * edge(q.y - 0.3, 0.035, 0.04)), indoors_);
  if (pane < 0.001) return vec3(0.);
  // A tree outside puts loose leaf shadows in the light, thickest at one top corner. It hardly stirs.
  float stir = uLeaves.y * (1. - uStill), swing = 0.035 * (0.6 + 1.4 * max(0., uLeaves.x - 0.7)), leafy = min(1.45, uLeaves.x * uLeaves.x);
  float dapple = 1.;
  if (close > 0.5) for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 root = vec2(2.15 - n * 0.62, 1.32 - 0.16 * mod(n, 2.));
    float lean = -2.45 + n * 0.2 + swing * sin(stir * (0.29 + n * 0.05) + n * 2.);
    vec2 way = vec2(cos(lean), sin(lean));
    vec2 v = q - root;
    float along = dot(v, way), off = dot(v, vec2(-way.y, way.x)) - 0.09 * along * along;
    float reach = 1.25 - n * 0.17;
    if (along < -0.3 || along > reach + 0.35 || abs(off) > 0.42) continue;
    dapple *= 1. - leafy * 0.45 * smoothstep(0.03, 0.006, abs(off)) * step(0., along) * smoothstep(reach, reach - 0.2, along);
    for (int k = 0; k < 9; k++) {
      float m = float(k);
      float hand = mod(m, 2.) * 2. - 1.;
      float tilt = hand * (0.62 + 0.25 * hash(vec2(n, m))) + 0.07 * sin(stir * 0.6 + m * 1.7 + n);
      vec2 leaf = vec2(along - (m + 0.6) / 9. * reach, off);
      leaf = vec2(cos(tilt) * leaf.x + sin(tilt) * leaf.y, -sin(tilt) * leaf.x + cos(tilt) * leaf.y);
      float long_ = 0.15 + 0.05 * hash(vec2(m, n + 4.));
      float x = (leaf.x - long_) / long_;
      float broad = 0.05 * (1. - x * x);
      dapple *= 1. - leafy * 0.5 * smoothstep(0.022, -0.022, abs(leaf.y) - broad) * step(abs(x), 1.);
    }
  }
  float falloff = 1. - 0.3 * dot(q / vec2(1.95, 1.12), q / vec2(1.95, 1.12)) * 0.5;
  vec3 c = vec3(pane * dapple * falloff);
  if (close > 0.5) {
    vec2 m = at.xy - light.xy * ((at.z - 5.2) / light.z);
    float t = uHung.y * (1. - uStill) + 6.;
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
    vec3 through = vec3(1.);
    through *= wires;
    through *= hung(m, yolk, 0.25, t * 0.09 + uMobile.y * 0.7, vec3(0.98, 0.66, 0.04));
    through *= hung(m, red, 0.17, t * 0.14 + 0.6 - uMobile.y, vec3(0.95, 0.16, 0.08));
    through *= hung(m, blue, 0.14, g * 1.3 + 0.7, vec3(0.12, 0.36, 0.95));
    through *= hung(m, dot_, 0.09, g * 1.9, vec3(0.14));
    through *= hung(m, top - vec2(0., 0.3), 0.12, a * 2.3 + 1., vec3(0.14));
    // Pushed, its glass throws more colour than it stops.
    vec3 dye = through / max(0.08, max(through.r, max(through.g, through.b)));
    c *= mix(vec3(1.), through * (1. + 4. * max(0., uHung.x - 0.85) * (1. - min(dye.r, min(dye.g, dye.b)))), min(1., uHung.x * 1.6));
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
// A candle's corner once it is out: nothing there is any lighter or warmer than what is left, the colour of the rest of the room.
vec3 snuffed(vec3 c, vec3 left, float near){ return mix(c, min(c, left), near * (1. - min(uLit, 1.))); }

// The warmth the candles throw on the wall and the floor round their corner, as far as they are turned up.
vec3 candlelight(vec2 flame){
  float d = dot(flame, flame);
  return vec3(1., 0.47, 0.16) * uLit * uLit * (0.34 * exp(-d / 0.045) + 0.1 * exp(-d / 0.25));
}

// What comes in from above is the colour of what is up there: the surface of the sea, a cold moon, a late afternoon.
vec3 skyColour(){ return mix(mix(mix(vec3(0.8, 0.88, 1.), vec3(0.42, 0.85, 1.), uWater), vec3(0.58, 0.72, 1.), uBlinds), vec3(1., 0.86, 0.64), uSun); }
// How strongly: a little as the room is, and a great deal with the skylight wide open.
float skyOpen(){ return uSky < 1. ? 0.2 * uSky : 0.2 + (uSky - 1.) * (1. + 0.6 * uBlinds); }

// How far a place is from the line between two others.
float stroke(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
// The photograph's own tonearm stands still, so it is taken out: from the record with the record's far side, and from
// the deck with the bare metal beside it. The one that moves is drawn in its place.
vec2 withoutArm(vec2 uv){
  vec2 q = (uv - RECORD) * vec2(PHOTO, 1.);
  if (abs(q.x) > 0.05 || abs(q.y) > 0.03) return uv;
  float was = min(stroke(q, vec2(0.0365, -0.0185), vec2(0.0302, -0.0035)), stroke(q, vec2(0.0302, -0.0035), vec2(0.0195, 0.0142)));
  was = min(was, stroke(q, vec2(0.0205, 0.0142), vec2(0.0105, 0.0185)) - 0.0022);
  if (was > 0.0034) return uv;
  return length(q) < RIM ? RECORD - q / vec2(PHOTO, 1.) : uv + vec2(0.0088 / PHOTO, 0.);
}

// Another place. The same room, built as somewhere else, so all that is worked out here is what stands at each point of it:
// how it looks at night and what colour it is under a white light. Every light in the room then falls on it as it did.
vec3 there(vec2 u){ return texture2D(uPlace, clamp(u, 0.002, 0.998) * 0.5).rgb; }
vec3 flooded(vec2 u){ return texture2D(uPlace, clamp(u, 0.002, 0.998) * 0.5 + vec2(0.5, 0.)).rgb; }
vec3 emptied(vec2 u){ return texture2D(uPlace, clamp(u, 0.002, 0.998) * 0.5 + vec2(0., 0.5)).rgb; }
// What is what in it: the things that stay, the openings, and one thing more that belongs to the place (Place in record.ts).
vec3 parts(vec2 u){ return texture2D(uPlace, clamp(u, 0.002, 0.998) * 0.5 + 0.5).rgb; }
vec3 whitely(vec3 c){ return min(c * 1.5 + 0.035, 1.); }
float grit(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float rough(vec2 p){ return grit(p) * 0.55 + grit(p * 2.1 + 7.) * 0.3 + grit(p * 4.3 + 3.) * 0.15; }
vec2 seenAt(vec3 at){ return 0.5 + 0.5 * vec2(at.x, -at.y) / (at.z * LENS_TAKES); }
// How far a place is from the player, going round the corners.
float wayTo(vec3 at, float wall){
  vec2 a = vec2(at.x + 1.49, at.y + 0.14);
  float z = FAR - at.z;
  return wall < 0.5 ? length(a) : wall < 2.5 ? length(vec2(abs(a.x) + z, a.y)) : length(vec2(a.x, abs(a.y) + z));
}
// Through its openings, the sea. The current moves it, and the deep is how far out you can see.
vec3 outside(vec2 u, float t){
  float low = smoothstep(0.505, 0.58, u.y);
  vec2 w = vec2(rough(vec2(u.x * 26. + t * 0.25, u.y * 70. - t * 0.9)), rough(vec2(u.x * 18. - t * 0.3, u.y * 60. - t * 1.2 + 9.))) - 0.5;
  vec2 to = u + w * vec2(0.01, 0.022) * low * (0.5 + 0.7 * uDrift);
  to.y += 0.006 * sin(t * 0.7 + u.x * 9.) * low * (0.4 + uDrift);
  vec3 c = there(mix(u, to, parts(to).g));
  c = mix(c, vec3(0.36, 0.43, 0.5), 0.5 * smoothstep(0.3, 0.75, rough(vec2(u.x * 5. - t * 0.05, u.y * 7. + t * 0.02))) * mix(1.4, 0.7, min(uDeep, 1.)));
  float crest = smoothstep(0.63, 0.8, rough(vec2(u.x * 20. + t * 0.2, u.y * 85. - t * 1.1)));
  return c + vec3(0.5, 0.58, 0.62) * crest * smoothstep(0.52, 0.62, u.y) * 0.35 * uDrift;
}
// Puts it in place of the room at one point of the view, as far as it has come. "gone" comes back as how much of what is
// there now is the other place, "open" how much is an opening in it, and "pool" how deep the point is in the water.
void changed(vec3 d, vec2 uv, vec2 held, float t, inout vec3 lit, inout vec3 night, out float gone, out float open, out float pool){
  // A line of sight exactly level or straight ahead never meets the walls beside it.
  d.xy += step(abs(d.xy), vec2(1e-4)) * 2e-4;
  float square;
  float wall = wallOf(d);
  vec3 at = meets(d, vec3(0., 0., 1.), square);
  vec3 what = parts(uv);
  float wet = smoothstep(0., 0.75, uFlood);
  float way = wayTo(at, wall) / 9.;
  pool = 0.;
  // The farthest stone is over just as it gets to 1.
  float turned = uTurned * 0.8;
  gone = smoothstep(0., 0.14, turned - way * 0.86);
  vec3 wasLit = lit, wasNight = night;
  if (uStill > 0.5) {
    // For whoever would rather nothing moved, one room simply becomes the other.
    gone = smoothstep(0., 1., uTurned);
    pool = wall > 3.5 ? wet : 0.;
    night = mix(mix(night, flooded(held), wet), there(held), gone);
    lit = mix(lit * mix(1., 0.6, pool * what.b), whitely(there(held)), gone);
  } else if (wall > 3.5) {
    // The tide comes in from the window first, and then over everything.
    float front = uFlood * 1.35 - length((at.xz - vec2(3.3, 5.6)) * vec2(1., 0.8)) / 8.2 - 0.16 * (rough(at.xz * 1.3) - 0.5) - 0.012 * sin(t * 1.1 + at.x * 1.7);
    pool = smoothstep(0., 0.035, front);
    vec2 rip = vec2(rough(at.xz * 3.4 + vec2(t * 0.22, -t * 0.3)), rough(at.xz * 3.1 + vec2(-t * 0.26, t * 0.18) + 5.)) - 0.5;
    vec2 u = uv + rip * vec2(0.01, 0.016) * pool * what.b * (0.3 + 0.7 * uDrift) * smoothstep(7.1, 5.6, at.z);
    // Just ahead of the water, the floor is already dark with it.
    float damp = 1. - 0.45 * smoothstep(-0.09, 0., front);
    vec3 sea = there(u);
    night = mix(night * damp, mix(flooded(u), sea, gone), pool);
    lit = mix(lit * damp, mix(lit * mix(1., 0.55, what.b), whitely(sea), gone), pool);
    float glint = max(0., rip.x + rip.y);
    float lace = smoothstep(0.42, 0.72, rough(at.xz * 9. + vec2(t * 0.1, 0.)));
    float foam = (smoothstep(-0.004, 0.006, front) * smoothstep(0.075, 0., front) * (0.35 + 0.65 * lace) + 0.35 * smoothstep(0.012, 0., abs(front - 0.11)) * lace) * step(0.001, uFlood) * step(uFlood, 0.999);
    vec3 white = vec3(0.45, 0.56, 0.62) * glint * glint * 0.7 * (0.3 + 0.7 * uDrift) * pool + vec3(0.52, 0.6, 0.64) * foam;
    night += white * what.b; lit += white * what.b;
    gone *= pool;
  } else if ((wall < 0.5 && at.x > 0.) || (wall > 1.5 && wall < 2.5)) {
    // Plaster has no stones to turn. It goes over as a wall does when water comes through it, dark at the edge.
    vec2 on = wall < 0.5 ? at.xy : at.zy;
    float front = turned * 1.16 - way * 0.86 - 0.14 * rough(on * 1.6 + wall * 9.) - 0.05 * rough(on * 7.);
    gone = smoothstep(0., 0.03, front);
    float damp = 1. - 0.42 * smoothstep(-0.07, 0., front) * smoothstep(0.12, 0., front) * step(0.001, uTurned) * step(uTurned, 0.999);
    vec3 sea = there(uv);
    night = mix(mix(night, flooded(uv), wet), sea, gone) * damp;
    lit = mix(lit, whitely(sea), gone) * damp;
  } else {
    // Stone by stone: each turns over where it is, first round the player and then outward.
    vec2 on = wall < 0.5 ? at.xy : wall < 2.5 ? at.zy : at.xz;
    vec2 size = vec2(0.56, 0.29), g = on / size;
    g.x += 0.5 * mod(floor(g.y), 2.);
    vec2 c = floor(g), l = fract(g) - 0.5, m = c + 0.5;
    m.x -= 0.5 * mod(c.y, 2.);
    m *= size;
    vec3 middle = wall < 0.5 ? vec3(m, FAR) : wall < 2.5 ? vec3(at.x, m.y, m.x) : vec3(m.x, at.y, m.y);
    float k = clamp((turned - wayTo(middle, wall) / 9. * 0.76 - hash(c + wall * 17.) * 0.11) / 0.13, 0., 1.);
    gone = step(0.5, k);
    if (k >= 1.) { night = there(uv); lit = whitely(night); }
    else {
      night = mix(night, flooded(uv), wet);
      if (k > 0.) {
        float a = k * k * (3. - 2. * k) * 3.14159265, face = cos(a), thick = sin(a);
        vec2 q = l;
        q.x /= max(abs(face), 0.001); q.y *= 1. + 0.35 * l.x * thick; q /= 1. + 0.06 * thick;
        if (abs(q.x) > 0.5 || abs(q.y) > 0.5) {
          // Between two of them, already the place behind.
          night = mix(there(uv) * (0.55 + 0.3 * what.g), emptied(uv) * 0.3, what.r); lit = whitely(night) * 0.6; gone = 1.;
        } else {
          vec2 w = m + q * size;
          vec2 u = seenAt(wall < 0.5 ? vec3(w, FAR) : wall < 2.5 ? vec3(at.x, w.y, w.x) : vec3(w.x, at.y, w.y));
          float stood = parts(u).r;
          vec3 plain = emptied(u);
          if (face > 0.) {
            night = mix(mix(texture2D(uNight, clamp(u, 0.003, 0.997)).rgb, flooded(u), wet), plain, stood);
            lit = mix(texture2D(uRoom, clamp(u, 0.003, 0.997)).rgb, whitely(plain), stood);
          } else { night = mix(there(u), plain * 0.7, stood); lit = whitely(night); }
          float shade = mix(0.42, 1., abs(face)) * mix(1., mix(0.55, 1., smoothstep(0.5, 0.44, abs(q.x)) * smoothstep(0.5, 0.42, abs(q.y))), thick);
          vec3 rim = vec3(0.2, 0.25, 0.29) * thick * smoothstep(0.43, 0.5, abs(q.x)) * 0.4;
          night = night * shade + rim; lit = lit * shade + rim;
        }
      }
    }
  }
  open = what.g * gone;
  if (uStill < 0.5) {
    // The curtain is drawn aside, and it is another curtain.
    vec2 cloth = abs(uv - vec2(0.833, 0.44)) - vec2(0.036, 0.34);
    float hangs = 1. - smoothstep(0., 0.006, max(cloth.x, cloth.y));
    if (hangs > 0. && wall < 3.5) {
      float go = clamp((turned - 0.52) / 0.2, 0., 1.);
      go = go * go * (3. - 2. * go);
      float line = mix(0.79, 0.885, go) + 0.006 * sin(uv.y * 17. + t * 1.3) * sin(go * 3.1416);
      float past = smoothstep(line + 0.004, line - 0.004, uv.x);
      vec3 sea = there(uv);
      night = mix(night, mix(mix(wasNight, flooded(uv), wet), sea, past), hangs);
      lit = mix(lit, mix(wasLit, whitely(sea), past), hangs);
      gone = mix(gone, past, hangs);
      open = what.g * gone;
    }
    // What stands in the room stays where it is. Only its light changes, and its feet get wet.
    if (what.r > 0.003) {
      float over = smoothstep(0., 0.14, turned - way * 0.86);
      vec3 sea = there(held);
      night = mix(night, mix(mix(wasNight, flooded(held), wet), sea, over), what.r);
      lit = mix(lit, mix(wasLit, min(whitely(sea), wasLit * 1.1 + 0.05), over), what.r);
    }
  }
  lit *= 1. - open;
}

// Noir. A car goes by outside, and its lights come in through the blinds and across the room. Wherever they have been, it is a
// detective's office. The light is worked out from where the car is: each point of the room looks back at it through the
// windows, so the stripes slide and lean as they do, and it is out of the same windows that the streetlight comes in.
vec3 swept_ = vec3(0.);
// Where the way from a light outside to a point of the room comes through the wall on the left: how far along, how high, and
// how much of the way is left.
vec3 throughWall(vec3 at, vec3 lamp){ float f = (WALLS.x - lamp.x) / (at.x - lamp.x); vec3 w = mix(lamp, at, f); return vec3(w.z, w.y, 1. - f); }
float slats(float y, float soft){ return smoothstep(0.24 + soft, 0.24 - soft, abs(fract(y / 0.088) - 0.5)); }
vec3 carAt(float k){ return vec3(WALLS.x - 5., 0.75, mix(-11.5, 7., k)); }
// What a car's lights leave on a point of the room, from where they came through the wall.
// spread is how much gets round the slats.
float beamed(vec3 way, float k, float spread){
  float window = smoothstep(2.05, 2.45, way.x) * smoothstep(5.1, 4.4, way.x) * (1. - 0.7 * edge(way.x - 3.6, 0.05, 0.1));
  float high = smoothstep(-0.75, -0.62, way.y) * smoothstep(1.6, 1.5, way.y);
  return window * high * max(spread, slats(way.y, 0.13)) * smoothstep(0., 0.1, k) * smoothstep(1.02, 0.9, k);
}
float beamed(vec3 way, float k){ return beamed(way, k, 0.); }
// Someone outside. A car parked across the street puts its lights on, and one of two people is standing in them. Nothing in it
// moves (_lib/place.ts has when). It is a real person's outline, 1 where they stand in the way, thrown on the far wall: her on
// the left of the picture and him on the right, each 1.8 metres across and 3.5 high from the floor.
const float PARKED = 0.5;
float parked(){ return uPasses.y; }
float someone(vec3 at){
  vec3 lamp = carAt(PARKED);
  vec3 far = lamp + (at - lamp) * (FAR - lamp.z) / (at.z - lamp.z);
  vec2 p = vec2((far.x - 0.98) / 1.8, (far.y + 1.3) / 3.5);
  if (abs(p.x) > 0.49 || p.y > 0.99) return 0.;
  // Their feet are where the wall meets the floor, and the shadow comes a little way over the boards.
  float over = smoothstep(-0.16, 0., p.y);
  vec2 q = vec2((p.x + 0.5 + uPasses.z) * 0.5, 1. - max(p.y, 0.004));
  return over * texture2D(uPlace, q * 0.5 + vec2(0., 0.5)).r;
}
// The streetlight: one hard lamp, high up on the left. The lower sash has no blind, only wet glass.
vec3 lampAt(){ return vec3(WALLS.x - 3.5, 2.6, 1.); }
float streetlit(vec3 way, float soft){
  float sash = 0.;
  for (int i = 0; i < 3; i++) sash += edge(way.x - (4.62 + 0.8 * float(i)), 0.24, 0.015 + 0.03 * way.z);
  if (sash < 0.001) return 0.;
  sash *= smoothstep(-0.62, -0.57, way.y) * smoothstep(1.46, 1.41, way.y);
  return sash * mix(0.55 * (1. - 0.9 * edge(way.y - 0.1, 0.03, 0.03)), slats(way.y, soft + 0.09 * way.z), smoothstep(0.44, 0.5, way.y));
}
void sweptIn(vec3 d, vec2 uv, vec2 held, inout vec3 lit, inout vec3 night, out float gone, out float open){
  d.xy += step(abs(d.xy), vec2(1e-4)) * 2e-4;
  float square;
  float wall = wallOf(d);
  vec3 at = meets(d, vec3(0., 0., 1.), square);
  vec3 what = parts(uv);
  bool left = wall > 0.5 && wall < 1.5;
  float k = uTurned / 0.9;
  vec3 way = throughWall(at, carAt(k));
  // The near end of the room is lit first, and the wall the windows are in as the car turns into the street.
  float along = left ? 0.6 + k * 17. - (at.z - 4.4) * 0.8 : min(way.x, 1.2 + k * 17.);
  // It is one room and then, in the full glare, the other: never both.
  gone = uStill > 0.5 ? smoothstep(0., 1., uTurned) : smoothstep(2.45, 2.75, along);
  if (uStill < 0.5) {
    if (left) swept_ = vec3(1., 0.9, 0.7) * what.g * gone * exp(-pow((k - 0.42) * 4.2, 2.)) * 0.4;
    else swept_ = vec3(1., 0.88, 0.66) * beamed(vec3(along, way.yz), k) * 0.7;
    // Another goes by now and then. The room stays as it is.
    if (uPasses.x >= 0.) {
      vec3 w2 = throughWall(at, carAt(uPasses.x));
      swept_ += vec3(1., 0.88, 0.66) * gone * (left ? what.g * exp(-pow((uPasses.x - 0.42) * 4.2, 2.)) * 0.3 : beamed(w2, uPasses.x) * 0.42);
    }
    if (parked() > 0.) {
      vec3 w3 = throughWall(at, carAt(PARKED));
      swept_ += vec3(1., 0.88, 0.66) * gone * parked() * (left ? what.g * 0.2 : beamed(w3, PARKED, 0.42) * 0.65 * (1. - 0.97 * someone(at)));
    }
  }
  vec3 office = there(held);
  night = mix(night, office, gone);
  lit = mix(lit, min(office * 2.1 + 0.02, 0.9), gone);
  open = what.g * gone;
  lit *= 1. - open;
}

// Child's Play. The sun flares, as it does at the start of a reel of home movies, and where it burns through there are no
// walls, only a wooden pier in the last of the day.
vec3 flare_ = vec3(0.);
// How far the day has gone down. The sun's own fader can hold a little of it back, or let it go.
float dusk(){ return clamp(uDusk.x + 0.4 * smoothstep(0.2, 0., uSunUp) - 0.5 * max(0., uSunUp - 1.) * uDusk.x, 0., 1.); }
// The pier at one point, at this time of day.
vec3 pier(vec2 u, vec3 what){
  float down = dusk(), t = uTime * (1. - uStill);
  // The sea moves, more the nearer it is.
  float near = smoothstep(0.44, 0.62, u.y);
  vec2 w = vec2(rough(vec2(u.x * 30. + t * 0.12, u.y * 90. - t * 0.45)), rough(vec2(u.x * 22. - t * 0.15, u.y * 80. - t * 0.6 + 9.))) - 0.5;
  vec2 to = u + w * vec2(0.003, 0.009) * what.b * (0.35 + near);
  u = mix(u, to, parts(to).b);
  // The breeze fills the curtain, and nothing else. It hangs from its pole, is held along the post, and lies on the boards, so
  // it only ever swings out from where it was painted, over what is behind it.
  vec2 v = u;
  if (u.x > 0.8 && u.x < 0.9 && u.y > 0.17 && u.y < 0.76 && what.r < 0.5) {
    float fall = (u.y - 0.19) / 0.57;
    float out_ = 0.0125 * smoothstep(0.02, 0.55, fall) * smoothstep(1., 0.72, fall) * (0.55 + 0.45 * sin(t * 0.75 - fall * 2.6)) * (0.7 + 0.3 * sin(t * 0.29 + 1.));
    out_ += 0.0016 * smoothstep(0.1, 0.5, fall) * smoothstep(1., 0.8, fall) * sin(t * 1.7 - fall * 7.);
    float from = mix(0.8315, 0.8085, fall);
    v.x -= max(0., out_) * smoothstep(0., 0.04, u.x - from);
    vec3 is = parts(v);
    float cloth = is.b * (1. - is.g);
    if (cloth > 0.5) { u = v; what = vec3(0.); }
  }
  vec3 day = there(u), late = flooded(u);
  // The lights over the water come on string by string, and run round the wheel once they are.
  if (u.x < 0.135 && u.y > 0.39 && u.y < 0.55) {
    vec2 q = (u - vec2(0.0805, 0.4565)) * vec2(PHOTO, 1.);
    float round_ = atan(q.y, q.x) / 6.2832 * 18.;
    float string = length(q) < 0.045 ? hash(vec2(floor(round_), 2.)) * 0.55 + 0.4 : hash(vec2(floor(u.x * 90.), 5.)) * 0.45;
    if (u.y > 0.49) string = 0.6;
    float on = smoothstep(string, string + 0.04, uDusk.y);
    float runs = length(q) < 0.045 ? 0.82 + 0.3 * sin(round_ * 2.0944 - t * 2.2) : 1.;
    // Unlit, none of it is any brighter than the sky behind it.
    vec3 grey = vec3(0.3, 0.5, 0.2), least = u.y > 0.49 ? vec3(0.33, 0.36, 0.45) : flooded(vec2(0.012, min(u.y, 0.455))) + 0.035;
    vec3 unlit = late * min(1., dot(least, grey) / max(dot(late, grey), 0.01));
    late = mix(unlit, late * runs, on);
  }
  vec3 c = mix(day * vec3(0.93, 0.86, 0.8), late * mix(vec3(0.58, 0.58, 0.64), vec3(0.86), what.g), down);
  // Halfway down everything goes gold, and then rose.
  c *= mix(vec3(1.), vec3(1.1, 0.88, 0.76), 4. * down * (1. - down));
  // Where the sea catches what is left of the sun.
  float glint = smoothstep(0.7, 0.86, rough(vec2(u.x * 60. + t * 0.2, u.y * 260. - t * 1.3)));
  c += mix(vec3(0.6, 0.45, 0.28), vec3(0.22, 0.16, 0.2), down) * glint * what.b * smoothstep(0.56, 0.45, u.y) * (0.5 + 0.5 * sin(t * 2. + u.x * 300.));
  return c;
}
// A long way off, over the water. They make no sound.
vec3 fireworks(vec2 uv, float sky){
  vec3 c = vec3(0.);
  if (uDusk.z <= 0. || sky < 0.01 || uStill > 0.5) return c;
  for (int i = 0; i < 4; i++) {
    float n = float(i), beat = 3.4;
    float since = uDusk.z - n * 0.85;
    if (since < 0.) continue;
    float round_ = floor(since / beat), age = since - round_ * beat;
    vec2 h = vec2(hash(vec2(n, round_)), hash(vec2(round_ + 3., n + 7.)));
    // By turns over the rides and out at sea on the other side.
    vec2 to = mod(n, 2.) < 0.5 ? vec2(0.085 + 0.05 * h.x, 0.19 + 0.1 * h.y) : vec2(0.9 + 0.045 * h.x, 0.27 + 0.1 * h.y);
    vec2 q = (uv - to) * vec2(PHOTO, 1.);
    q.y -= 0.004 * age * age;
    float open = 0.05 * (0.7 + 0.5 * h.y) * (1. - exp(-age * 2.6)), r = length(q);
    if (r > 0.09) continue;
    float spoke = atan(q.y, q.x) / 6.2832 * 26.;
    float ray = abs(fract(spoke) - 0.5) / 26. * 6.2832 * r;
    float reach = open * (0.5 + 0.5 * hash(vec2(floor(spoke), n + round_)));
    float spark = smoothstep(0.002, 0.0004, ray) * smoothstep(reach * 0.35, reach, r) * smoothstep(reach + 0.0015, reach, r) * (0.45 + 0.55 * hash(vec2(floor(spoke), floor(r * 260.) + floor(age * 9.))));
    vec3 ink = h.x < 0.4 ? vec3(1., 0.8, 0.5) : h.x < 0.7 ? vec3(1., 0.62, 0.56) : vec3(0.86, 0.9, 1.);
    float fades = exp(-age * 1.15) * smoothstep(3.3, 2.2, age);
    c += ink * (spark * 1.9 + 0.16 * exp(-r * r / 0.0012) * exp(-age * 3.)) * fades;
  }
  return c * sky;
}
void burned(vec2 uv, vec2 held, inout vec3 lit, inout vec3 night, out float gone, out float open){
  vec3 what = parts(uv);
  float t = uTime * (1. - uStill);
  if (uStill > 0.5) gone = smoothstep(0., 1., uTurned);
  else {
    // It comes in from the side the sun is on, in slow tongues.
    float way = (1. - uv.x) * 0.95 + 0.3 * abs(uv.y - 0.4) + 0.5 * (rough(uv * vec2(3.4, 1.9) + vec2(t * 0.12, -t * 0.05)) - 0.5);
    float front = uTurned * 2.05 - 0.35 - way;
    gone = smoothstep(-0.015, 0.09, front);
    float hot = exp(-pow(front / (front < 0. ? 0.07 : 0.19), 2.)), wide = exp(-pow(front / (front < 0. ? 0.24 : 0.46), 2.));
    float shows = smoothstep(0., 0.08, uTurned) * smoothstep(1., 0.86, uTurned);
    flare_ = (vec3(1., 0.86, 0.6) * hot * 0.85 + vec3(0.95, 0.36, 0.08) * wide * 0.55 + vec3(0.5, 0.06, 0.02) * wide * wide * 0.25) * shows;
  }
  vec3 out_ = pier(held, what) + fireworks(uv, what.g * (1. - what.b));
  night = mix(night, out_, gone);
  lit = mix(lit, min(there(held) * 1.12, 0.95), gone);
  open = what.g * gone;
  lit *= 1. - open;
  indoors_ = 1. - gone;
}

// Whether that is still behind what the record comes out of: the top of something, or, as a negative, the bottom of it.
bool hid(vec2 uv, vec3 how){ return how.y < 0. ? uv.y < -how.y : uv.y > how.y; }
// Where on a flying record this is, against its edge, or well outside it if it isn't there or is still behind something.
vec2 flying(vec2 uv, vec4 at, vec3 how){
  if (how.z < 0.5 || hid(uv, how)) return vec2(9.);
  return (uv - at.xy) * vec2(PHOTO, 1.) / at.z;
}
// The shadow it throws on whatever is under it: close and dark when it is nearly down, far and soft when it is not.
float flyingShade(vec2 uv, vec4 at, vec3 how){
  if (how.z < 0.5 || hid(uv, how)) return 0.;
  vec2 q = (uv - at.xy) * vec2(PHOTO, 1.) / at.z - vec2(0.16, 0.34) * at.w;
  float soft = 0.05 + 0.5 * at.w;
  return (0.6 - 0.28 * at.w) * smoothstep(1. + soft, 1. - soft, length(q));
}

vec3 film(vec2 uv){
  vec3 c = texture2D(uFilm, clamp(uv, 0.003, 0.997)).rgb;
  return mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, uColour) * uTint * (1. - uDark);
}

// What the projector is throwing at one point of its frame: the film, with whatever is lettered on it.
vec3 thrown(vec2 f, float weave){
  vec3 c = film(f + weave);
  // Its brightest frames would burn out on a white wall, so they are held back as the film stock would.
  c *= 1. - 0.34 * smoothstep(0.35, 1., dot(c, vec3(0.3, 0.59, 0.11)));
  float low = smoothstep(0.62, 0.86, f.y);
  vec3 word = texture2D(uWords, f + weave).rgb;
  c *= 1. - 0.5 * low * uUnder;
  c += vec3(1., 0.95, 0.84) * word * uSay;
  return c * (1. - 0.3 * pow(length(f - 0.5) * 1.5, 3.));
}

// A record close to. The one in the photograph is small, so once one is nearer to you than that it is drawn: what it
// would give back under a white light, with q across it from -1 to 1 and soft the size of one pixel there.
float over_ = 0.;
float bar(vec2 p, vec2 at, vec2 half_, float soft){ vec2 d = abs(p - at) - half_; return smoothstep(soft, -soft, max(d.x, d.y)); }
vec3 pressing(vec2 q, float spin, vec3 dye, float soft){
  float r = length(q), a = atan(q.y, q.x);
  // The light lies across it in two fans, as it does on anything turned on a lathe, broken up by what is in the grooves.
  float fan = abs(cos(a - 2.25)), broad = pow(fan, 6.), tight = pow(fan, 44.);
  float loud = noise(vec3(r * 46., 1., 4.)) * 0.65 + noise(vec3(r * 130., 3., 9.)) * 0.35;
  float cut = smoothstep(0.385, 0.4, r) * smoothstep(0.978, 0.962, r);
  float between_ = smoothstep(0.009, 0.004, min(abs(r - 0.53), min(abs(r - 0.672), abs(r - 0.815))));
  float line = sin(r * 330.) * smoothstep(0.0085, 0.004, soft);
  vec3 c = vec3(0.021, 0.02, 0.021);
  c += vec3(0.93, 0.97, 1.) * (broad * (0.035 + 0.13 * loud) + tight * (0.08 + 0.16 * loud)) * mix(0.55, 1. - 0.6 * between_, cut);
  c *= 1. + 0.3 * line * cut * (1. - between_);
  c += 0.012 * between_ * cut;
  // Its edge is rounded, and catches what is above it.
  c += vec3(0.95, 0.97, 1.) * 0.13 * smoothstep(0.016, 0.003, abs(r - 0.985)) * (0.25 + 0.75 * smoothstep(-0.2, 1., -sin(a)));
  // The label goes round, and the light on it doesn't.
  vec2 t = vec2(cos(spin) * q.x + sin(spin) * q.y, -sin(spin) * q.x + cos(spin) * q.y);
  vec3 paper = dye * (0.8 + 0.1 * broad);
  float type_ = bar(t, vec2(0., -0.17), vec2(0.15, 0.017), soft) + bar(t, vec2(0., -0.115), vec2(0.085, 0.008), soft);
  type_ += bar(t, vec2(-0.17, 0.), vec2(0.05, 0.007), soft) + bar(t, vec2(0.18, 0.), vec2(0.04, 0.007), soft);
  type_ += bar(t, vec2(0., 0.13), vec2(0.13, 0.007), soft) + bar(t, vec2(0., 0.165), vec2(0.1, 0.007), soft) + bar(t, vec2(0., 0.2), vec2(0.12, 0.007), soft);
  paper *= 1. - 0.72 * min(type_, 1.);
  paper *= 1. - 0.12 * smoothstep(0.008 + soft, 0.002, abs(r - 0.31));
  c = mix(c, paper, smoothstep(0.342 + soft, 0.342 - soft, r));
  return mix(c, vec3(0.02), smoothstep(0.024 + soft, 0.024 - soft, r));
}

// The covers, the names and the ledge, as they are cut out of the one picture.
const float COVERS = 640. / 912., NAMES_ = 213. / 912., WOOD = 853. / 912.;
// A painted oak ledge, long_ sleeve halves to each end of its middle. A shorter one is the two ends of the same piece,
// joined. A sleeve stands on it at 0, with its back strip behind and its front edge under.
vec3 ledge(vec3 c, vec3 light, vec2 at, float h, float long_, float shown){
  vec2 s = at / h;
  if (abs(s.x) > long_ + 0.4 || abs(s.y - 0.1) > 0.6) return c;
  float fine = uZoom / uRes.y / (2. * LENS_TAKES.y) / h;
  // Its shadow on the wall under it.
  float below = s.y - 0.068;
  float ends = smoothstep(long_ + 0.02, long_ - 0.16, abs(s.x) + below * 0.25);
  float shade = step(0., below) * ends * (0.3 * exp(-below * 26.) + 0.17 * exp(-below * below * 34.));
  c *= 1. - shade * shown;
  float v = (s.y + 0.095) / 0.164;
  // The back strip is a little shorter than the front, which is nearer.
  float end = long_ - 0.041 * clamp((0.61 - v) / 0.12, 0., 1.);
  float on = smoothstep(fine, -fine, abs(s.x) - end) * smoothstep(-fine, fine, s.y + 0.095) * smoothstep(fine, -fine, s.y - 0.069);
  float whole = uLedge.w * 2.;
  float y = WOOD + (1. - WOOD) * clamp(v, 0.02, 0.98);
  vec3 wood = mix(texture2D(uSleeves, vec2(clamp((s.x + long_) / whole, 0.0005, 0.9995), y)).rgb,
                  texture2D(uSleeves, vec2(clamp(1. - (long_ - s.x) / whole, 0.0005, 0.9995), y)).rgb, smoothstep(-0.5, 0.5, s.x));
  return mix(c, wood * light, on * shown);
}

// One sleeve standing on its ledge on the wall, with its name lettered beside it. It is lit by whatever the wall is lit
// by, and by a picture light of its own when the room is dark.
vec3 hang(vec3 col, vec3 wall, vec2 uv, vec3 lit, vec4 at, float n, float shown, vec3 label, float swing, float full){
  vec2 q = (uv - at.xy) * vec2(PHOTO, 1.);
  float h = at.z;
  if (shown < 0.002 || abs(q.x) > h * 4. || abs(q.y) > h * 2.2) return col;
  float dark = 1. - 0.8 * uDay;
  vec3 lamp = vec3(1., 0.92, 0.8) * dark;
  vec2 from = q / h;
  vec3 c = col + lit * lamp * (0.12 + 0.13 * at.w) * exp(-dot(from, from) * 0.42) * smoothstep(2.2, 1.2, abs(from.y));
  // Its shadow on the wall. The light comes from above, so there is none over it, a thin one down its sides that starts
  // below its top, and more as it is lifted.
  vec2 away = max(abs(q - vec2(0.012, 0.03 + 0.09 * at.w) * h) - h * vec2(0.995, 0.97), 0.);
  float falls = smoothstep(-1.02, 0.2, from.y);
  c *= 1. - (0.2 + 0.14 * at.w) * falls * exp(-dot(away, away) / (h * h * (0.0035 + 0.02 * at.w)));
  float fine = uZoom / uRes.y / (2. * LENS_TAKES.y);
  // In a column each has a short ledge of its own.
  if (uBeside > 0.5) c = ledge(c, wall + lamp * 0.27, q - vec2(0., h), h, 1.12, 1.);

  float grown = h * (1. + 0.035 * at.w);
  vec2 s = (q + vec2(0., h * 0.07 * at.w)) / grown;
  // Swung round, its right edge comes toward you.
  float turned = swing * 0.62, deep_ = 5.;
  s.x = s.x * deep_ / (deep_ * cos(turned) + s.x * sin(turned));
  s.y *= (deep_ - s.x * sin(turned)) / deep_;
  vec3 light = wall * 0.95 + lamp * (0.42 + 0.3 * at.w);
  // The record looks out of the top.
  vec2 disc = s + vec2(0., 0.3 * at.w);
  float r = length(disc);
  float soft = fine / grown;
  vec3 vinyl = pressing(disc / 0.96, 0.6, label, soft);
  c = mix(c, vinyl * light, smoothstep(0.96 + soft, 0.96 - soft, r) * step(s.y, -0.9) * step(0.01, at.w) * full);
  vec2 b = abs(s) - 1.;
  float card = smoothstep(soft, -soft, max(b.x, b.y));
  vec3 cover = texture2D(uSleeves, vec2((n + clamp(s.x * 0.5 + 0.5, 0.004, 0.996)) / 4., clamp(s.y * 0.5 + 0.5, 0.004, 0.996) * COVERS)).rgb;
  cover += 0.05 * smoothstep(0.02, 0., 1. - abs(s.x)) + 0.05 * smoothstep(0.02, 0., s.y + 1.);
  c = mix(c, cover * light * (1. - 0.3 * sin(turned) * (0.6 - 0.4 * s.x)), card);

  // Printed on the wall below it, or beside it on a narrow screen: dark on a lit wall, pale on a dark one.
  vec2 w = mix(vec2(q.x / h * 0.5 + 0.5, (q.y / h - 1.13) / 0.6667), vec2((q.x / h - 1.2) / 2.6, (q.y / h + 0.5) / 0.8667), uBeside);
  if (w.x > 0.004 && w.x < 0.996 && w.y > 0. && w.y < 1.) {
    float ink = texture2D(uSleeves, vec2((n + w.x) / 4., COVERS + 0.005 + (NAMES_ - 0.01) * w.y)).r;
    c = mix(c, mix(min(c + 0.62 * vec3(1., 0.96, 0.88), 0.92), c * 0.14, smoothstep(0.45, 0.8, uDay)), ink * (1. - over_));
  }
  return mix(col, c, shown);
}

// The mixing desk: a plate of brushed metal in front of you, in the same light as the room. Whatever moves over the
// walls moves over it too, and the film shows in it.
float deskEdge(vec2 px, float round_){
  vec2 half_ = uDesk.zw * 0.5;
  vec2 b = abs(px - uDesk.xy - half_) - half_ + round_;
  return length(max(b, 0.)) + min(max(b.x, b.y), 0.) - round_;
}
vec3 plate(vec2 px, vec2 uv, float power){
  vec2 m = px / uRes.y;
  float below = (uDesk.y + uDesk.w - px.y) / uRes.y;
  float along = (px.x - uDesk.x) / uDesk.z;
  float brushed = noise(vec3(m.x * 5., m.y * 1100., 2.)) + 0.5 * noise(vec3(m.x * 22., m.y * 700., 8.)) - 0.75;
  float move = 1. - uStill;
  vec3 L = mix(vec3(0.15, 0.16, 0.18), vec3(0.6, 0.58, 0.55), uDay);
  L = mix(L, vec3(0.3, 0.215, 0.175) * mix(1., 0.6, max(0., sunk())), uSun);
  L = mix(L, vec3(0.12, 0.105, 0.1), uBlinds);
  L = mix(L, vec3(0.055, 0.125, 0.185) * mix(0.45, 1., uDeep), uWater);
  L = L * mix(0.6, 1., min(uSky, 1.)) + skyColour() * skyOpen() * 0.09 * max(uWater, max(uBlinds, uSun));
  // Brushed along its length, it smears the film above it down toward you.
  float across = (uv.x - MIDDLE.x) / HALF.x;
  float fx = clamp(across * 0.42 + 0.5, 0.03, 0.97);
  vec3 seen = (film(vec2(fx, 0.35)) + film(vec2(fx, 0.6)) + film(vec2(fx, 0.85))) / 3.;
  L += seen * power * 0.5 * exp(-across * across * 0.3) * exp(-below * 5.5);
  vec2 flame = (uv - vec2(CANDLES.x, uv.y)) * vec2(PHOTO, 1.);
  L += vec3(1., 0.46, 0.15) * uLit * exp(-dot(flame, flame) / 0.03) * exp(-below * 5.) * 0.4 * (1. - uDay);
  if (uWater > 0.001) {
    vec3 rings = ring(uv, uDrop0) + ring(uv, uDrop1) + ring(uv, uDrop2) + ring(uv, uDrop3);
    float t = uTide * move;
    float w = water(vec2(m.x * 3. + uLook.x * 4., m.y * 4.6) + rings.xy * 0.5, t);
    L += vec3(0.16, 0.62, 0.72) * w * uShine * 0.7 * (0.62 + 0.38 * sin(m.x * 3. - t * 0.5)) * uWater + rings.z * vec3(0.1, 0.3, 0.35) * uWater;
  }
  if (uBlinds > 0.001) {
    float slat = smoothstep(0.35, 0.65, 0.5 + 0.5 * sin((m.y + m.x * 0.16) * 120.));
    L += vec3(0.46, 0.35, 0.22) * slat * smoothstep(0.02, 0.12, along) * smoothstep(0.62, 0.36, along) * 0.42 * uStreet * uBlinds;
    L += vec3(0.75, 0.05, 0.04) * exp(-(1. - along) * 4.5) * 0.32 * uNeon * uGlow * uGlow * uBlinds;
  }
  if (uSun > 0.001) {
    vec3 low = normalize(vec3(-0.31, -0.1, 1.));
    vec3 gold = mix(vec3(1., 0.68, 0.38), vec3(1., 0.4, 0.2), smoothstep(0.2, 0.9, sunk()));
    L += gold * sunlight(vec3((m.x - 0.5 * uRes.x / uRes.y) * 4.4 - 0.9, m.y * 5. + 0.1, 7.1), low, 0.) * 0.42 * min(1.3, uSunUp * 1.3) * uSun;
  }
  vec3 c = L * (1. + 0.2 * brushed) * (1.1 - 0.9 * below);
  float px_ = max(1., uRes.y / 860.);
  c += (L * 1.1 + 0.05) * smoothstep(1.6 * px_, 0., below * uRes.y);
  c *= 1. - 0.5 * smoothstep(2.5 * px_, 0., px.y - uDesk.y);
  // It never gets so bright that its lettering can't be read.
  return c / (1. + 1.15 * c);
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
  vec2 held = withoutArm(uv);
  float move = 1. - uStill;
  // The record this is part of, if any: the one on the platter, or one in the air. Either way it is the same record in
  // the photograph that is looked up, only from somewhere else.
  vec2 deck = (uv - RECORD) * vec2(PHOTO, 1.), disc = deck;
  vec3 dye = uLabel;
  float spin = uSpin, printed = 1., bare = 0., aloft = 0.;
  // The wall as it would be without that record, for what hangs in front of it.
  vec3 plainWall = vec3(-1.), plainLit = vec3(0.);
  vec2 f0 = flying(uv, uFly0, uFlight0), f1 = flying(uv, uFly1, uFlight1);
  if (dot(f0, f0) < 1.) { aloft = 1.; disc = f0 * RIM; dye = uFlyInk0; spin = uSpin - uFlight0.x; }
  else if (dot(f1, f1) < 1.) { aloft = 1.; disc = f1 * RIM; dye = uFlyInk1; spin = uSpin + uFlight1.x; }
  if (aloft > 0.5) held = withoutArm(RECORD + disc * 0.985 / vec2(PHOTO, 1.));
  else if (uAboard < 0.5 && length(deck) < RIM + 0.0006) {
    // Nothing on it: the bare platter, a rubber mat in a ring of metal.
    bare = 1.; printed = 0.;
    held = RECORD + vec2(0.0238, 0.006) + deck * 0.02;
  }
  held = clamp(held, 0.003, 0.997);

  vec3 lit = texture2D(uRoom, held).rgb;
  vec3 night = texture2D(uNight, held).rgb;
  float gone = 0., open_ = 0., pool_ = 0.;
  if (uFlood + uTurned > 0.001 && aloft < 0.5) {
    if (uBy < 0.5) changed(d, uv, held, uTide * move, lit, night, gone, open_, pool_);
    else if (uBy < 1.5) sweptIn(d, uv, held, lit, night, gone, open_);
    else burned(uv, held, lit, night, gone, open_);
  }
  // Each of the lights below asks how much of the place it belongs to is there.
  float sea_ = uBy < 0.5 ? gone : 0., office = uBy > 0.5 && uBy < 1.5 ? gone : 0., pier_ = uBy > 1.5 ? gone : 0.;
  // The candles in the corner: their warm light wavers a little, as flames do. Only what they light moves.
  vec2 flame = (uv - CANDLES) * vec2(PHOTO, 1.);
  float corner = smoothstep(0.03, 0., dot(flame * vec2(1., 0.8), flame * vec2(1., 0.8)) - 0.02);
  vec3 left = vec3(0.96, 0.98, 1.06) * min(night.b, 0.34);
  // Out on the pier the day is still on the wall, so what is left is the wall itself, further along.
  if (pier_ > 0.001 && corner > 0.001) left = mix(left, pier(vec2(0.62, 0.5), vec3(0.)), pier_);
  // Round the wicks, and on the wall over them, the colour was the flames' own, so it goes with them.
  if (pier_ > 0.001 && corner > 0.001) {
    float own = exp(-dot(flame, flame) / mix(0.022, 0.003, smoothstep(-0.03, 0.03, flame.y))) * pier_ * (1. - min(uLit, 1.));
    vec3 grey = vec3(0.3, 0.5, 0.2);
    night = mix(night, left * min(1., dot(min(night, left), grey) / max(dot(left, grey), 0.01)), own);
  }
  night = snuffed(night, left, corner);
  float warm = smoothstep(0.02, 0.14, night.r - night.b) * exp(-dot(flame, flame) / 0.05);
  float waver = noise(vec3(uTime * 1.7, 3., 0.)) * 0.6 + noise(vec3(uTime * 5.3, 7., 0.)) * 0.4 - 0.5;
  night *= 1. + warm * waver * 0.09 * move;

  // The film drifts a hair in the gate and its lamp breathes. Both are slow: a shake would read as a film that stutters.
  float weave = (noise(vec3(uTime * 0.7, 1., 0.)) - 0.5) * 0.0012 * move;
  float flicker = 1. - 0.025 * noise(vec3(uTime * 1.6, 7., 0.)) * move;
  float power = uThrow * flicker * 0.94;
  float edge_ = uDeskOn > 0.001 ? deskEdge(gl_FragCoord.xy, 0.004 * uRes.y) : 9999.;
  if (uDeskOn > 0.995 && edge_ < -1.) {
    gl_FragColor = vec4(plate(gl_FragCoord.xy, uv, power) + (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.015, 1.);
    return;
  }

  // The record turns. What is printed on the label goes round with it: a block of small type and a title line.
  // The sheen on the grooves stays where the light is, as it does on a real record, and only trembles with the warp.
  float r = length(disc);
  if (aloft > 0.5 && uBehind > 0.5) {
    plainLit = texture2D(uRoom, uv).rgb;
    plainWall = mix(texture2D(uNight, uv).rgb, plainLit, uDay) / max(plainLit, vec3(0.3));
  }
  if (bare > 0.5) {
    float a = atan(deck.y, deck.x), d_ = length(deck);
    float ribs = 0.9 + 0.1 * sin(d_ * 5200.) * smoothstep(0.004, 0.006, d_);
    float mat = 0.2 * ribs + 0.05 * pow(abs(cos(a - 0.7)), 6.);
    float metal = 0.94 + 0.14 * pow(abs(cos(a - 0.8)), 4.);
    float k = mix(metal, mat, smoothstep(0.0258, 0.0254, d_) * smoothstep(0.0028, 0.0032, d_));
    k *= 1. - 0.6 * smoothstep(0.0009, 0.0005, abs(d_ - 0.0012));
    k = mix(k, 0.45, smoothstep(0.0275, 0.0284, d_));
    lit *= k; night *= k;
  } else if (r < 0.03) {
    float a = atan(disc.y, disc.x);
    float label = smoothstep(0.0094, 0.0084, r) * smoothstep(0.0012, 0.002, r);
    vec2 turned = vec2(cos(spin) * disc.x + sin(spin) * disc.y, -sin(spin) * disc.x + cos(spin) * disc.y);
    float block = smoothstep(0.0022, 0.0014, abs(turned.x - 0.0048)) * smoothstep(0.0034, 0.0026, abs(turned.y));
    float line = smoothstep(0.0008, 0.0003, abs(turned.y + 0.0046)) * smoothstep(0.0052, 0.0044, abs(turned.x));
    float ink = label * max(block * 0.8, line * 0.6) * printed;
    vec3 dyed = mix(vec3(1.), dye, smoothstep(0.0094, 0.0084, r));
    lit *= dyed; night *= dyed;
    lit *= 1. - 0.6 * ink; night *= 1. - 0.5 * ink;
    float grooves = smoothstep(0.011, 0.013, r) * smoothstep(0.0265, 0.0245, r);
    float sheen = pow(max(0., cos(a - 2.3)), 14.) + 0.6 * pow(max(0., cos(a + 0.9)), 20.);
    float warp = 1. + 0.5 * sin(uSpin + r * 400.);
    float gloss = max(uTurning, aloft);
    lit += 0.07 * sheen * grooves * warp * gloss; night += 0.03 * sheen * grooves * warp * gloss;
  }
  float close_ = 0.;
  vec3 pressed = vec3(0.);
  if (aloft > 0.5) {
    over_ = 1.;
    float size = dot(f0, f0) < 1. ? uFly0.z : uFly1.z;
    close_ = smoothstep(0.034, 0.048, size);
    pressed = pressing(disc / RIM, spin, dye, uZoom / uRes.y / (2. * LENS_TAKES.y) / size);
    lit = mix(lit, pressed, close_); night = mix(night, pressed * vec3(0.5, 0.42, 0.36), close_);
  }

  // The arm goes in across the record as the song plays: a bent tube, a head with the needle in it, and its shadow.
  float arm = 0., armShade = 0.;
  if (aloft < 0.5 && abs(deck.x) < 0.06 && abs(deck.y) < 0.045) {
    float fine = uZoom / uRes.y / (2. * LENS_TAKES.y);
    vec2 way = vec2(cos(uArm), sin(uArm)), over = vec2(-way.y, way.x);
    vec2 elbow = PIVOT + way * ARM * 0.76 - over * 0.0018, needle = PIVOT + way * ARM;
    vec2 from = PIVOT + way * 0.007;
    float tube = min(stroke(deck, from, elbow), stroke(deck, elbow, needle));
    float head = stroke(deck, mix(elbow, needle, 0.62), needle);
    arm = max(smoothstep(0.00075 + fine, 0.00075 - fine * 0.5, tube), 0.75 * smoothstep(0.0017 + fine, 0.0017 - fine, head));
    vec2 below = deck - vec2(0.0012, 0.0022);
    armShade = 0.45 * smoothstep(0.0028, 0.0004, min(stroke(below, from, elbow), stroke(below, elbow, needle) - 0.0006));
    // The record's edge sits in its own thin shadow.
    float edge = (length(deck) - RIM) / (0.0005 + fine);
    armShade = max(armShade, 0.72 * exp(-edge * edge));
    lit = mix(lit * (1. - armShade), vec3(0.88, 0.87, 0.84), arm);
    night = mix(night * (1. - armShade), vec3(0.5, 0.54, 0.58), arm);
  }

  vec3 col = mix(night, lit, uDay);
  // The end of a sunny day: the room itself in warm shade, and the sun lying across it.
  if (uSun > 0.001) {
    vec3 low = normalize(vec3(-0.31, -0.1, 1.));
    float square;
    vec3 at = meets(d, low, square);
    // The lower its fader, the lower it is: the light climbs the wall and reddens, and with the fader down it is evening.
    float down = sunk();
    vec3 shade = mix(lit * vec3(0.4, 0.325, 0.315), night * vec3(0.6, 0.52, 0.6), smoothstep(0.5, 1., down));
    shade = mix(shade, max(shade, night * 1.25), exp(-dot(flame, flame) / 0.006) * min(uLit, 1.));
    vec3 gold = shade + lit * mix(vec3(1., 0.68, 0.38), vec3(1., 0.4, 0.2), smoothstep(0.2, 0.9, down)) * sunlight(at, low, 1.) * square * 0.86 * smoothstep(0., 0.45, uSunUp) * mix(0.9, 1.25, smoothstep(0.7, 1.33, uSunUp));
    if (pier_ > 0.001) {
      // Out on the pier the light is all there already, so the mobile and the leaves only take from it.
      float day_ = 1. - dusk();
      vec3 shadows = mix(vec3(1.), 0.5 + 0.58 * sunlight(at, low, 1.), day_ * (1. - open_) * smoothstep(0.78, 0.6, uv.y) * smoothstep(0.1, 0.2, uv.x));
      gold = mix(gold, night * shadows * mix(1., mix(0.8, 1., min(uSunUp, 1.)), day_), pier_);
    }
    gold += lit * candlelight(flame) * 0.6 * (1. + 0.12 * waver * move) * mix(1., 0.35 + 0.65 * dusk(), pier_);
    // Turned up, the air is thick enough with dust for the sun to stand in it.
    float open = smoothstep(1., 2.5, uAir);
    gold = mix(gold, vec3(0.74, 0.46, 0.25), open * 0.2 * smoothstep(1.15, 0.1, length((uv - vec2(0.3, 0.38)) * vec2(1., 0.8))) * smoothstep(0., 0.45, uSunUp));
    col = mix(col, gold, uSun);
  }
  // A wet night, late.
  if (uBlinds > 0.001) {
    float t = uTime * move;
    float grey = dot(night, vec3(0.333));
    // The lights are out. Before the car comes it is still the room it was, with only the candles to see it by.
    float own = clamp(warm * 1.5, 0., 1.);
    vec3 noir = mix(night * (0.03 + 0.4 * grey) * vec3(0.84, 0.94, 1.08), night * 0.85, exp(-dot(flame, flame) / 0.0085) * min(uLit, 1.));
    if (office > 0.001) {
      // The office is painted by the light there is in it, so all of it is taken down to what a night leaves.
      vec3 room_ = night;
      float runs = 0.;
      if (open_ > 0.9 && uv.y > 0.12) {
        // Rain runs down the glass and bends what is out there, and only that: a bar or a frame is never bent.
        vec2 q = vec2(uv.x * 260., uv.y * 22. - uRain.y * move * 1.1);
        runs = noise(vec3(q, 1.));
        vec2 to = uv + vec2(noise(vec3(q * 0.7, 5.)) - 0.5, noise(vec3(q * 0.8, 8.)) - 0.5) * vec2(0.0014, 0.005) * min(1.3, 0.35 + uRain.x);
        if (parts(to).g > 0.9) room_ = there(to);
      }
      // What is left of a cigarette goes on burning by itself.
      if (uv.x < 0.13 && uv.y > 0.68 && uv.y < 0.81) {
        float up_ = smoothstep(0.8, 0.7, uv.y);
        room_ += vec3(0.16, 0.18, 0.2) * exp(-pow((uv.x - 0.0675 - 0.011 * up_ * (noise(vec3(uv.y * 30. + t * 0.5, t * 0.22, 1.)) - 0.5) * 2. - 0.004 * sin(uv.y * 40. + t * 0.8) * up_) / mix(0.0012, 0.0055, up_), 2.)) * up_ * smoothstep(0.68, 0.72, uv.y) * smoothstep(0.805, 0.79, uv.y);
      }
      // The sign outside. It burns for a while and goes out, and the room goes with it.
      float beat = mod(t, 7.6), late_ = smoothstep(5.7, 5.8, beat) * smoothstep(7.6, 7.45, beat);
      float faulty = step(7.3, beat) * step(0.5, hash(vec2(floor(t * 13.), 5.)));
      float neon = (1. + 0.03 * sin(t * 37.) * sin(t * 2.3)) * (1. - 0.93 * min(1., late_ + faulty * 0.6) * (1. - parked())) * (0.04 + 0.96 * uPasses.w) * uNeon * (uGlow > 0. ? pow(uGlow, 0.5) : 0.) * uCaught;
      float red = smoothstep(0.02, 0.12, room_.r - room_.g * 1.3) * smoothstep(0.8, 0.83, uv.x);
      // The tube is white where it burns, and red all round.
      red = max(red, smoothstep(0.5, 0.68, room_.r) * step(0.86, uv.x) * step(uv.x, 0.91) * open_);
      float street = (uStreet > 0. ? 0.25 : 0.) + mix(0.2, 0.75, min(uStreet, 1.)) + 0.6 * max(0., uStreet - 1.);
      grey = dot(room_, vec3(0.333));

      vec3 dim = room_ * (0.03 + 0.42 * grey) * vec3(0.8, 0.95, 1.05);
      // The skylight has nothing over it but rain.
      dim *= mix(1., 0.4, smoothstep(0.13, 0.1, uv.y));
      // The city through the windows on the left, and the tube itself with what is right beside it.
      dim = mix(dim, room_ * (0.45 + 0.9 * smoothstep(0.35, 0.75, max(room_.r, room_.g))) * street, open_ * step(uv.x, 0.5) * 0.9);
      dim = mix(dim, room_ * mix(vec3(1.25, 0.6, 0.6), vec3(1.5, 1.1, 1.05), smoothstep(0.62, 0.85, room_.r)) * neon + dim * 0.4, min(red, 1.));
      dim += (vec3(0.05, 0.06, 0.065) + vec3(0.22, 0.03, 0.03) * neon * step(0.5, uv.x)) * smoothstep(0.66, 0.95, runs) * open_ * min(1.3, 0.3 + uRain.x);
      // Candles burn low here. There is no warmth in the room but what is right round them.
      float flames = smoothstep(0.5, 0.8, room_.r) * own;
      dim = mix(dim, room_ * mix(0.16, 0.95, flames), own) + lit * vec3(0.5, 0.2, 0.06) * exp(-dot(flame, flame) / 0.006) * 0.3 * uLit;

      // The streetlight, down through the blinds and across the panels, hard enough to cut.
      float square;
      vec3 at = meets(d, vec3(0.6, -0.2, 0.75), square);
      if (uv.x > 0.17) dim += lit * vec3(1., 0.84, 0.58) * streetlit(throughWall(at, lampAt()), 0.07) * square * 1.35 * street;
      // It comes through the rain on the glass, so runs of water slide down the wall in it.
      float run = noise(vec3(uv.x * 46., uv.y * 7. - uRain.y * move * 0.75, 4.)) * 0.6 + noise(vec3(uv.x * 100., uv.y * 15. - uRain.y * move * 1.5, 7.)) * 0.4;
      dim *= 1. + (smoothstep(0.3, 0.75, run) - 0.35) * 0.6 * min(1.5, uRain.x * uRain.x) * smoothstep(0.1, 0.3, dim.g) * (1. - own) * (1. - open_) * step(uv.y, 0.8);

      // The neon is the only colour there is. It comes in low from the right: along the wall, over the boards, and down one side
      // of whatever stands in its way.
      vec3 blood = vec3(0.84, 0.05, 0.05) * neon;
      float pushed = smoothstep(0.85, 1.33, uGlow);
      float wall_ = exp(-max(0., 0.83 - uv.x) / mix(0.1, 0.24, pushed)) * smoothstep(0.02, 0.3, uv.y) * (uv.x > 0.83 ? 0.45 : 1.);
      vec2 lies = (uv - vec2(0.84, 0.86)) * vec2(PHOTO, 1.) / vec2(mix(0.42, 0.7, pushed), 0.15);
      float wet = exp(-pow((uv.x - 0.872 - (uv.y - 0.75) * 0.12) / 0.028, 2.)) * smoothstep(0.735, 0.78, uv.y);
      dim += lit * blood * (0.42 * wall_ * (1. - smoothstep(0.7, 0.78, uv.y)) + (exp(-dot(lies, lies)) * 0.85 + wet * 0.9) * smoothstep(0.68, 0.78, uv.y)) * (1. - 0.9 * min(red, 1.)) * (1. - open_);
      float here = parts(uv).r;
      if (here > 0.05) {
        float side = 0.;
        for (int i = 0; i < 6; i++) side += (here - parts(uv + vec2(0.0012 + 0.0036 * float(i), 0.)).r) * (6. - float(i));
        dim += (lit * 0.75 + 0.1) * blood * max(0., side) * 0.05 * smoothstep(0.1, 0.65, uv.x) * smoothstep(0.3, 0.5, uv.y);
      }
      dim += (lit + 0.6 * open_ * step(uv.x, 0.2)) * swept_;

      // The light stands in the smoke between the windows and the wall.
      {
        float far_ = min(FAR / d.z, 9.), shafts = 0., cars = 0.;
        float jitter = grain(gl_FragCoord.xy, move * uTime);
        for (int i = 0; i < 9; i++) {
          vec3 q = d * far_ * ((float(i) + jitter) / 9.);
          if (q.x < WALLS.x + 0.02 || q.z < 1.) continue;
          vec3 way = throughWall(q, lampAt());
          shafts += streetlit(way, 0.1) * (0.35 + 0.65 * way.z);
          if (uTurned < 0.98) cars += beamed(throughWall(q, carAt(uTurned / 0.9)), uTurned / 0.9);
          if (uPasses.x >= 0.) cars += beamed(throughWall(q, carAt(uPasses.x)), uPasses.x) * 0.7;
          if (parked() > 0.) { vec3 from = throughWall(q, carAt(PARKED)); cars += beamed(from, PARKED, 0.42) * (1. - someone(q)) * parked() * 0.7; }
        }
        float hangs = 0.35 + 1.1 * smoke(vec3(d.xy / d.z * 5., 5.));
        dim += (vec3(0.5, 0.42, 0.3) * shafts * street * 0.1 + vec3(0.5, 0.45, 0.34) * cars * 0.045) * hangs * (0.6 + 0.4 * min(uAir, 2.));
      }
      noir = mix(noir, dim, office);
      // The smoke by the window has the neon in it.
      vec2 by = (uv - vec2(0.84, 0.42)) * vec2(PHOTO, 1.);
      noir += vec3(0.3, 0.02, 0.025) * smoke(vec3(d.xy / d.z * 5., 5.)) * exp(-dot(by, by) / 0.05) * neon * 0.6 * office;
    } else noir += lit * swept_;
    noir *= 1. + warm * waver * 0.1 * move;
    noir += lit * candlelight(flame) * max(0., uLit * uLit - 0.4) * mix(0.8, 0.12, office);
    // The arm of the player catches whatever light there is.
    noir += vec3(0.1, 0.09, 0.07) * arm;

    float drift = smoke(vec3(d.xy / d.z * 5., 5.));
    // Turned up, the smoke fills the room, and everything lit in it blooms.
    float open = smoothstep(1., 2.5, uAir);
    noir = mix(noir, vec3(0.17, 0.15, 0.145) * (0.35 + 1.3 * drift) + noir * 0.4, open * 0.26);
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
    float clear_ = max(uChoose, smoothstep(-0.05, 0.12, max(behind.x, behind.y)));
    // Long swells pass over the smaller ripples, so it comes and goes the way the sea does.
    float swell = 0.62 + 0.38 * sin(at.x * 0.75 + at.z * 0.3 - t * 0.55) * sin(t * 0.21 + 1.);
    vec3 deep = mix(night * mix(vec3(0.16, 0.42, 0.6), vec3(0.34, 0.6, 0.76), sea_) + lit * vec3(0., 0.012, 0.024), night * 0.85, clamp((night.r - night.b) * 3.2, 0., 1.) * exp(-dot(flame, flame) / 0.03));
    float shine = clear_ > 0. ? water(q * 1.05, t) * (0.25 + square) * swell * clear_ * (1. - 0.75 * warm) : 0.;
    shine = shine * 0.98 * uShine + rings.z * 0.3 * clear_;
    deep = mix(deep * vec3(1.18) * mix(0.42, 1., uDeep), deep, clamp(warm * 1.5, 0., 1.));
    // Pushed, the blue of it wells up from the floor.
    deep += lit * vec3(0.01, 0.2, 0.42) * max(0., uDeep - 1.) * (0.55 + 0.9 * uv.y) * (1. - warm);
    vec3 through = vec3(0.31, 0.83, 0.9);
    deep += lit * candlelight(flame) * (1. + 0.12 * waver * move);
    deep += lit * through * shine * 0.95;
    if (open_ > 0.001) deep = mix(deep, outside(uv, t) * vec3(0.5, 0.74, 0.88) * mix(0.55, 1., min(uDeep, 1.)), open_);
    col = mix(col, deep, uWater * (1. - uDay));
  }
  float dark = 1. - 0.6 * uDay;
  // The skylight. The glass itself, the pool of light under it on the rug and whatever stands there, and what it leaves
  // on the walls. Shut, all of that goes, and the room draws in round the film and the candles.
  float worn = max(uWater, max(uBlinds, uSun));
  if (worn > 0.001 && abs(uSky - 1.) + skyOpen() > 0.001) {
    vec3 sky = skyColour();
    float open = skyOpen() * (1. - 0.7 * office);
    float glass = smoothstep(0.62, 0.85, min(lit.r, min(lit.g, lit.b))) * smoothstep(0.115, 0.095, uv.y) * smoothstep(0.2, 0.24, uv.x) * smoothstep(0.76, 0.72, uv.x);
    vec2 pool = (uv - vec2(0.47, 0.9)) * vec2(PHOTO, 1.) / vec2(0.62, 0.27);
    float down = exp(-dot(pool, pool) * 1.3) * smoothstep(0.62, 0.8, uv.y);
    float walls = smoothstep(0.02, 0.2, uv.y) * exp(-pow((uv.x - 0.48) * 2.6, 2.)) * (1. - 0.6 * uv.y);
    float shut = 1. - min(uSky, 1.);
    col *= mix(1., mix(0.5, 1., exp(-dot(flame, flame) / 0.022)), shut * worn);
    col = mix(col, col * 0.12, glass * shut * worn);
    // Out of doors there is no skylight, only sky.
    col += sky * (glass * 0.75 * max(0., uSky - 1.) + lit * (down * 0.8 + walls * 0.26) * open) * worn * (1. - 0.8 * pier_);
  }
  vec3 bareWall = col;
  // Its outline is as smooth as anything else on the wall.
  if (aloft > 0.5 && uBehind > 0.5) {
    float at_ = (1. - r / RIM) * uFly1.z / (uZoom / uRes.y / (2. * LENS_TAKES.y));
    col = mix(plainWall * plainLit * 0.62, col, clamp(at_ / 1.5, 0., 1.));
  }
  // One going in behind the sleeves is under them, and so is its shadow.
  bool under = uBehind > 0.5 && uFlight1.z > 0.5;
  if (under && aloft < 0.5) col *= 1. - 0.7 * flyingShade(uv, uFly1, uFlight1);
  if (uChoose > 0.002) {
    vec3 wall = plainWall.x < 0. ? bareWall / max(lit, vec3(0.3)) : plainWall;
    if (uBeside < 0.5) col = ledge(col, wall + vec3(1., 0.92, 0.8) * (1. - 0.8 * uDay) * 0.27, (uv - uLedge.xy) * vec2(PHOTO, 1.) - vec2(0., uLedge.z), uLedge.z, uLedge.w, smoothstep(0.1, 0.7, uChoose));
    col = hang(col, wall, uv, lit, uSleeve0, 0., uShown.x, uLabel0, uSwing.x, uFull.x);
    col = hang(col, wall, uv, lit, uSleeve1, 1., uShown.y, uLabel1, uSwing.y, uFull.y);
    col = hang(col, wall, uv, lit, uSleeve2, 2., uShown.z, uLabel2, uSwing.z, uFull.z);
    col = hang(col, wall, uv, lit, uSleeve3, 3., uShown.w, uLabel3, uSwing.w, uFull.w);
  }
  // Whatever else falls on the wall from here on falls on the sleeve, and not on the record behind it.
  if (under && aloft > 0.5) lit = plainLit;
  // One in the air is in front of everything on the wall, and its shadow falls on all of it.
  if (aloft > 0.5) { if (!under) col = bareWall; }
  else {
    col *= 1. - max(flyingShade(uv, uFly0, uFlight0), under ? 0. : flyingShade(uv, uFly1, uFlight1));
    float line_ = 1.4 * uZoom / uRes.y / (2. * LENS_TAKES.y);
    if (uFlight0.z > 0.5 && f0.x < 8.9) col *= mix(0.3, 1., smoothstep(0., line_, (length(f0) - 1.) * uFly0.z));
    if (!under && uFlight1.z > 0.5 && f1.x < 8.9) col *= mix(0.3, 1., smoothstep(0., line_, (length(f1) - 1.) * uFly1.z));
  }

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
  col *= 1. - 0.82 * lettering * smoothstep(0.36, 0.6, uDay) * (1. - uThrow) * smoothstep(0.22, 0., uChoose) * (1. - aloft);
  float inside = 1. - smoothstep(-0.012, 0.008, max(e.x, e.y));
  col = mix(col, col * (0.45 + 0.55 * uDay) * (1. - 0.45 * uSun), inside * uThrow * max(smoothstep(0., 0.04, dot(glow, vec3(0.333))), 0.9 * pier_ * dusk() * (1. - uSay)));
  col += lit * (thrown(s * 0.5 + 0.5, weave) + 0.02) * inside * power * dark;

  // The polished floor gives the screen back, blurred, and more faintly the nearer it comes to you.
  if (uv.y > FLOOR_LINE) {
    float below = uv.y - FLOOR_LINE;
    vec2 m = (vec2(uv.x, FLOOR_LINE - below) - MIDDLE) / HALF;
    float blur = 0.08 + below * 2.4;
    float mirrored = smoothstep(1. + blur, 1. - blur, abs(m.x)) * smoothstep(1. + blur * 1.6, 1. - blur * 1.6, abs(m.y));
    // A rug takes the light but gives no reflection.
    float polished = 1. - 0.85 * smoothstep(0.06, 0.16, lit.r - lit.b);
    col += lit * glow * mirrored * (0.45 + 0.3 * uAir) * polished * power * dark * (1. - 0.6 * pool_) * (1. - 0.6 * pier_);
    // Standing water gives back the picture itself, broken up by the current.
    if (pool_ > 0.001) {
      vec2 p_ = vec2(uv.x * 26., below * 90.);
      vec2 r_ = m + (vec2(rough(p_ + vec2(uTide * move * 0.3, 0.)), rough(p_.yx + vec2(0., uTide * move * 0.4))) - 0.5) * vec2(0.12, 0.4) * (0.4 + 0.6 * uDrift);
      float seen_ = edge(r_.x, 1., 0.08) * edge(r_.y, 1., 0.1);
      vec3 what_ = parts(uv);
      col += film(r_ * 0.5 + 0.5) * seen_ * 0.34 * pool_ * what_.b * (1. - what_.r) * power * dark;
    }
  }

  // What has been played keeps a little of the song's light in its grooves, from the rim in to the needle.
  if (aloft < 0.5 && bare < 0.5 && r < RIM && uRest > 0.002) {
    float soft = uZoom / uRes.y / (2. * LENS_TAKES.y);
    float played = smoothstep(uNeedle - soft, uNeedle + soft, r) * smoothstep(RIM - 0.0006, RIM - 0.0006 - 2. * soft, r) * (1. - arm);
    float a = atan(disc.y, disc.x);
    float sheen = 0.5 + 0.5 * pow(abs(cos(a - 0.7)), 3.);
    vec3 tint = vec3(0.1, 0.36, 0.44) * uWater * min(uDeep, 1.) + vec3(0.42, 0.05, 0.035) * uBlinds + vec3(0.4, 0.2, 0.06) * uSun * min(uSunUp, 1.);
    col += tint * played * sheen * uRest * 0.42;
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
        beam += film(vec2(b.x, -b.y) * 0.5 + 0.5) * (dust * (0.15 + 0.85 * min(uAir, 1.)) + 4. * mote * move * min(uAir, 1.));
      }
    }
    col += beam * far_ / 14. * 0.11 * power * dark * (1. - 0.55 * close_) * (1. - 0.6 * uSun);
  }

  // The light coming down from the skylight, where there is something in the air to show it. It leans a little, breaks
  // into shafts, and fades before it reaches you.
  if (skyOpen() > 0.001 && worn > 0.001) {
    float t = uTime * move;
    vec2 o = (uv - vec2(0.5, -0.42)) * vec2(PHOTO, 1.);
    float way = o.x / max(o.y, 0.05) + 0.06;
    float rays = noise(vec3(way * 9. + t * 0.04, t * 0.05, 3.)) * 0.6 + noise(vec3(way * 23. - t * 0.03, t * 0.06, 9.)) * 0.4;
    float shaft = (0.3 + smoothstep(0.3, 0.75, rays)) * edge(way, 0.6, 0.2) * smoothstep(0.045, 0.13, uv.y) * exp(-max(0., uv.y - 0.1) * 1.55);
    // Over the film it thins out, so the picture is never lost.
    col += skyColour() * shaft * skyOpen() * 0.36 * worn * (1. - pier_) * (1. - 0.75 * office) * (1. - 0.86 * inside * uThrow);
  }

  // Under water, the air is water. What drifts in it goes with the current.
  if (uWater > 0.001) {
    float wet = uWater * (1. - uDay);
    vec2 g = d.xy / d.z;
    float specks = 0.;
    for (int i = 0; i < 3; i++) {
      float n = float(i);
      vec2 at = g * (7. + n * 6.) + vec2(uTide * (0.1 - n * 0.02) + 0.3 * sin(uTide * 0.21 + n * 2.), -uTide * (0.07 + 0.02 * n)) * move + n * 17.3;
      vec2 cell = floor(at);
      float h = hash(cell + n * 5.1);
      vec2 v = fract(at) - 0.5 - 0.6 * (vec2(hash(cell + 3.7), hash(cell + 9.2)) - 0.5);
      float size = 0.014 + 0.036 * h * h;
      specks += smoothstep(size, size * 0.15, length(v)) * smoothstep(0.35, 1., 0.5 + 0.5 * sin(uTide * 0.8 * move + h * 40.)) * step(h, 0.06 + 0.62 * uDrift * uDrift);
    }
    col += vec3(0.5, 0.92, 1.) * specks * uDrift * uDrift * 0.5 * wet * (1. - 0.75 * inside * uThrow);
  }

  // The desk's shadow on what is behind it, and the desk, while it is coming or going.
  if (uDeskOn > 0.001) {
    float near_ = max(0., deskEdge(gl_FragCoord.xy + vec2(0., 0.012 * uRes.y), 0.004 * uRes.y)) / uRes.y;
    col *= 1. - uDeskOn * (1. - 0.45 * uDay) * (0.5 * exp(-near_ * 38.) + 0.2 * exp(-near_ * 9.));
  }
  col = col * (1. - 0.55 * min(1., dot(flare_, vec3(0.4)))) + flare_;
  // The lens: darker toward the corners of the frame, more so at night.
  col *= 1. - (0.08 + 0.26 * (1. - uDay)) * pow(length(p * vec2(1. / max(wide, 1.), 1.)) * 1.45, 2.4);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * (0.02 + 0.045 * uBlinds) * (1. - uDay);
  if (edge_ < 1.) col = mix(col, plate(gl_FragCoord.xy, uv, power), uDeskOn * smoothstep(0.7, -0.7, edge_));
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;
