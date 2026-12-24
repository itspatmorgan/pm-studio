// The hi-fi's control unit, lit as an object in the room: powder-coated steel, a sheet of glass over a printed scale,
// moulded keys and a spun aluminium knob. By day the light is the skylight and the window; at night it is a little
// moonlight, the candles off to the right, and what the unit gives off itself.
//
// Measured in CSS pixels from the top left of its front face, y downward. Normals have y up and z toward you.
export const TOP = 8;
export const MARGIN = 40;
export const UNIT = `
precision highp float;
uniform vec2 uRes, uBox, uLamp;
uniform float uDpr, uScrews, uTurn, uAt, uDay, uOn;
uniform vec4 uGlass, uKeys;
uniform vec3 uKnob, uDown;
uniform sampler2D uPrint;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float box(vec2 p, vec2 c, vec2 b, float r) { vec2 q = abs(p - c) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// A round thing standing off the face, from its foot to its top.
float hull(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-4), 0., 1.); return length(p - a - d * h) - r; }
float cover(float d) { return clamp(.5 - d * uDpr, 0., 1.); }

// What a polished thing sees when it looks this way.
vec3 room(vec3 d) {
  vec3 day = mix(vec3(.2, .18, .155), vec3(.62, .62, .6), smoothstep(-.4, .1, d.y));
  day += vec3(2.3, 2.35, 2.4) * smoothstep(.42, .58, d.y) * smoothstep(1., .86, d.y) * smoothstep(.75, .5, abs(d.x));
  day += vec3(1.1, 1.15, 1.2) * smoothstep(-.5, -.66, d.x) * smoothstep(-.25, 0., d.y) * smoothstep(.6, .4, d.y);
  vec3 night = mix(vec3(.012, .011, .012), vec3(.03, .036, .05), smoothstep(-.4, .3, d.y));
  night += vec3(.16, .21, .32) * smoothstep(.42, .62, d.y) * smoothstep(.75, .4, abs(d.x));
  night += vec3(1.1, .5, .16) * exp(-14. * dot(d.xy - vec2(.72, -.2), d.xy - vec2(.72, -.2)));
  return mix(night, day, uDay);
}
// The light that falls on a dull thing facing this way.
vec3 falls(vec3 n) {
  vec3 day = mix(vec3(.4, .385, .36), vec3(1.12, 1.13, 1.14), .5 + .5 * n.y) + vec3(.36, .355, .34) * max(dot(n, vec3(-.25, .8, .546)), 0.);
  vec3 night = vec3(.07, .082, .112) * mix(.35, 1.4, .5 + .5 * n.y) + vec3(.05, .026, .011) * max(dot(n, vec3(.8, -.1, .59)), 0.);
  return mix(night, day, uDay);
}
vec3 mirror(vec3 n) { return vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.); }
// Two lights thrown by the unit itself onto whatever is near.
vec3 own(vec2 p) {
  float lamp = exp(-dot(p - uLamp, p - uLamp) / 190.);
  float glass = exp(-max(box(p, (uGlass.xy + uGlass.zw) * .5, (uGlass.zw - uGlass.xy) * .5, 2.), 0.) / 7.);
  return uOn * (vec3(1., .42, .1) * lamp * .55 + vec3(1., .62, .26) * glass * .07);
}
float shadow(vec2 p, vec2 c, float r, float rise) {
  float blur = 1. + rise * .55;
  float thrown = hull(p, c, c + vec2(.22, .85) * rise, r - blur * .3);
  float touch = length(p - c) - r;
  return (1. - .5 * (1. - smoothstep(-blur, blur, thrown))) * (1. - .38 * exp(-max(touch, 0.) / 2.2));
}
vec2 out2(vec2 v) { return vec2(v.x, -v.y) / max(length(v), 1e-3); }

// A moulded key in a countersunk hole: a cylinder with an eased rim and a shallow dish for a fingertip.
void key(inout vec3 col, vec2 p, vec2 c, vec3 paint, float down, float glow) {
  float r = 11.5, rise = mix(6., 1.6, down);
  vec2 v = p - c;
  float d = length(v);
  vec3 lip = normalize(vec3(-out2(v) * .85, .6));
  col = mix(col, vec3(.55) * falls(lip) + .25 * room(mirror(lip)), cover(d - r - 3.));
  col = mix(col, vec3(.012) + .02 * falls(vec3(0, 0, 1)), cover(d - r - 1.3));
  vec2 top = c + vec2(0., rise * .24);
  vec2 u = p - top;
  float e = length(u);
  vec3 side = vec3(out2(u), 0.);
  col = mix(col, paint * falls(normalize(side + vec3(0, 0, .25))) * .75, cover(hull(p, c, top, r)));
  float rim = smoothstep(r - 2.6, r - .1, e);
  float dish = e / r * .3 * (1. - smoothstep(r - 4.2, r - 2., e));
  vec3 n = normalize(vec3(out2(u) * (rim * 1.1 - dish), 1.));
  vec3 seen = mirror(n);
  float edge = pow(1. - n.z, 2.);
  vec3 face = paint * (falls(n) + glow * vec3(.5, .9, .4) * (1. - .7 * rim)) + room(seen) * (.035 + .3 * edge);
  // Lower in its hole, it sits in the hole's own shade.
  face *= 1. - .3 * down * smoothstep(-2., -r, u.y);
  col = mix(col, face, cover(e - r));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 p = px - vec2(${MARGIN}., ${MARGIN + TOP}.);
  vec4 print = texture2D(uPrint, px * uDpr / uRes);
  vec3 front = vec3(0., 0., 1.);
  float ends = min(p.x, uBox.x - p.x);

  // The body: a front you face and a top you see a little of, folded over a soft edge.
  float slope = 5. * clamp(-p.y / ${TOP}., 0., 1.);
  float body = box(p, vec2(uBox.x * .5, uBox.y * .5 + 20. - ${TOP}. * .5), vec2(uBox.x * .5 - slope, uBox.y * .5 + 20. + ${TOP}. * .5), 3.);
  float fold = smoothstep(2.2, -2.2, p.y);
  vec3 n = normalize(vec3(0., fold, 1. - fold + .02));
  n.x += (smoothstep(3., 0., uBox.x - p.x) - smoothstep(3., 0., p.x)) * .8;
  // The grain of the paint, just enough to break the light up.
  float grain = noise(p * 2.3) + .5 * noise(p * 5.1) - .75;
  n = normalize(n + vec3(grain * .035, (noise(p * 2.3 + 40.) - .5) * .05, 0.));
  vec3 lacquer = vec3(.735, .725, .695);
  vec3 col = lacquer * falls(n) * (1. + grain * .025);
  col *= mix(1.03, .84, smoothstep(0., uBox.y, p.y)) * mix(1., .95 + .05 * noise(p * .02), 1.);
  col += room(mirror(n)) * .03;
  // Across the top, the light drops off toward the wall behind.
  col *= mix(1., .8, smoothstep(-2., -${TOP}., p.y));

  // Shade from everything that stands on it.
  float shade = shadow(p, vec2(uKeys.x, uKeys.w), 11.5, mix(6., 1.6, uDown.x)) * shadow(p, vec2(uKeys.y, uKeys.w), 11.5, mix(6., 1.6, uDown.y)) * shadow(p, vec2(uKeys.z, uKeys.w), 11.5, mix(6., 1.6, uDown.z)) * shadow(p, uKnob.xy, uKnob.z, 13.);
  col *= mix(1., shade, step(0., p.y));
  // Printed on: the names of things, and the knob's scale.
  col += lacquer * own(p) * step(0., p.y);
  // In the dark the names are lit through from behind, so you can still read them.
  col = mix(col, mix(col * .2, vec3(.62, .41, .2), uOn * (1. - uDay)), print.g);

  // The keys.
  key(col, p, vec2(uKeys.x, uKeys.w), mix(vec3(.15, .27, .135), vec3(.17, .4, .15), uOn), uDown.x, uOn * .35);
  key(col, p, vec2(uKeys.y, uKeys.w), vec3(.6, .592, .565), uDown.y, 0.);
  key(col, p, vec2(uKeys.z, uKeys.w), vec3(.6, .592, .565), uDown.z, 0.);

  // The knob: a milled skirt, a polished chamfer, and a spun face that holds the light in fans.
  {
    vec2 c = uKnob.xy, top = c + vec2(0., 3.2), v = p - top;
    float r = uKnob.z, e = length(v);
    vec2 way = out2(v);
    float around = atan(v.x, -v.y);
    float mill = .72 + .28 * sin((around - uTurn) * 72.);
    vec3 side = normalize(vec3(way, .2));
    col = mix(col, (vec3(.34) * falls(side) + .3 * room(mirror(side))) * mill, cover(hull(p, c, top, r)));
    vec3 cut = normalize(vec3(way * .75, 1.));
    vec3 metal = vec3(.93, .92, .895) * room(mirror(cut)) * .8 + .12 * falls(cut);
    metal *= mix(mill, 1., smoothstep(r, r - 1.2, e));
    float lathe = .93 + .14 * hash(vec2(floor(e * 4.), 3.));
    float sky = pow(abs(dot(way, normalize(vec2(-.12, 1.)))), 9.), win = pow(abs(dot(way, normalize(vec2(-1., .22)))), 22.), fire = pow(abs(dot(way, normalize(vec2(1., -.28)))), 16.);
    vec3 spun = mix(vec3(.03, .034, .044) + vec3(.1, .125, .17) * sky + vec3(.3, .14, .05) * fire, vec3(.3, .3, .295) + vec3(.62) * sky + vec3(.34) * win, uDay) * lathe;
    // The middle, where the tool came to rest.
    spun *= 1. - .25 * smoothstep(2.2, 0., e);
    metal = mix(metal, spun, cover(e - r + 2.6));
    // One black line, cut in.
    float s = sin(uTurn), k = cos(uTurn);
    vec2 q = vec2(k * v.x + s * v.y, -s * v.x + k * v.y);
    metal = mix(metal, vec3(.012), cover(box(q, vec2(0., -r * .62), vec2(.95, r * .22), .9)));
    metal += vec3(.9, .42, .12) * uOn * .12 * smoothstep(.2, 1., way.x) * smoothstep(r - 4., r, e);
    col = mix(col, metal, cover(e - r));
  }

  // The scale: a window cut in the steel, the print and its pointer lying behind the glass.
  {
    vec2 mid = (uGlass.xy + uGlass.zw) * .5, halves = (uGlass.zw - uGlass.xy) * .5;
    float d = box(p, mid, halves, 2.5);
    vec2 g = vec2(box(p + vec2(.5, 0.), mid, halves, 2.5) - box(p - vec2(.5, 0.), mid, halves, 2.5), box(p + vec2(0., .5), mid, halves, 2.5) - box(p - vec2(0., .5), mid, halves, 2.5));
    vec3 cut = normalize(vec3(-g.x, g.y, .7));
    col = mix(col, vec3(.7) * falls(cut) + .15 * room(mirror(cut)), cover(d - 1.4));
    vec2 q = (p - uGlass.xy) / (uGlass.zw - uGlass.xy);
    float deep = 1. - .75 * exp(-(p.y - uGlass.y) / 4.) - .35 * exp(-(p.x - uGlass.x) / 3.);
    vec3 plate = vec3(.017, .0175, .018) * falls(front) * 1.4 * deep;
    // Lit from behind by two small bulbs, so it is not quite even.
    float bulbs = .5 + .6 * exp(-7. * pow(q.x - .24, 2.) - 1.6 * pow(q.y - .7, 2.)) + .6 * exp(-7. * pow(q.x - .78, 2.) - 1.6 * pow(q.y - .7, 2.));
    plate += uOn * vec3(.034, .0145, .0035) * bulbs;
    vec3 ink = vec3(.52, .5, .45) * falls(front) * deep;
    plate = mix(plate, mix(ink, vec3(1., .69, .33) * bulbs, uOn), print.r);
    float reach = cover(abs(p.y - 41.5) - 6.5);
    plate *= 1. - .6 * reach * smoothstep(2.4, 0., abs(p.x - uAt - 1.3));
    vec3 needle = vec3(.78, .13, .035) * (falls(front) * .8 * deep + uOn * .75);
    plate = mix(plate, needle, reach * cover(abs(p.x - uAt) - .8));
    plate += uOn * vec3(.3, .05, .01) * reach * exp(-abs(p.x - uAt) / 2.6);
    // On the glass itself: the skylight, leaning across, and a bright line where its lower edge is ground.
    float lean = q.x + q.y * .16;
    float pane = smoothstep(.5, .515, lean) * smoothstep(.86, .845, lean) + .6 * smoothstep(.885, .895, lean) * smoothstep(.945, .935, lean);
    plate += mix(vec3(.004, .006, .01), vec3(.026, .0275, .029), uDay) * (.12 + pane * (1. - .75 * q.y));
    plate += mix(.02, .22, uDay) * smoothstep(-1.3, -.4, d) * smoothstep(.5, 1., q.y);
    col = mix(col, plate, cover(d));
  }

  // The pilot lamp: a faceted jewel in a turned ring.
  {
    vec2 v = p - uLamp;
    float e = length(v);
    vec3 ring = normalize(vec3(out2(v) * (e - 4.6) * .75, 1.));
    col = mix(col, vec3(.9) * room(mirror(ring)) * .75 + .1 * falls(ring), cover(e - 5.8));
    vec3 dome = normalize(vec3(out2(v) * e / 3.7, .75));
    float facet = .85 + .15 * cos(atan(v.y, v.x) * 8.);
    vec3 jewel = vec3(.2, .075, .02) * falls(dome) * facet + .1 * room(mirror(dome));
    jewel += uOn * mix(vec3(1.4, .42, .06), vec3(1.6, 1.15, .6), exp(-e * e / 3.5)) * facet;
    col = mix(col, jewel, cover(e - 3.6));
    col += uOn * vec3(.5, .2, .04) * exp(-e / 4.5);
  }

  // A screw at each end.
  if (uScrews > .5) for (int i = 0; i < 2; i++) {
    vec2 v = p - vec2(i == 0 ? 11. : uBox.x - 11., uKeys.w + 5.);
    float e = length(v), turn = i == 0 ? .62 : -1.05;
    vec3 head = normalize(vec3(out2(v) * e * .16, 1.));
    col *= 1. - .45 * exp(-max(e - 3.6, 0.) / 1.2) * step(3.6, e);
    vec3 steel = vec3(.32) * falls(head) + .5 * room(mirror(head));
    float slot = abs(v.x * sin(turn) - v.y * cos(turn));
    steel = mix(steel, vec3(.02), cover(slot - .55));
    col = mix(col, steel, cover(e - 3.6));
  }

  // Onto the room: the unit, and the shade it throws around itself.
  float solid = cover(body);
  float around = .42 * exp(-max(body, 0.) / 11.) * smoothstep(${MARGIN}., 12., body);
  col = col / (1. + max(col - .82, 0.) * .8);
  col = pow(max(col, 0.), vec3(1. / 2.2)) + (hash(px * uDpr) - .5) * .014;
  // A lamp burning throws a little into the air over the case, too.
  gl_FragColor = vec4(clamp(col, 0., 1.) * solid, solid + around * (1. - solid));
}
`;
