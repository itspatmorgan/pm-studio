import { createProgram, fullscreenTriangle, hexToRgb, type GL, type Program } from './gl';

/**
 * Patterns draw in art space: 630 units tall, as wide as the canvas's shape allows, y pointing down.
 * The engine maps art space onto device pixels, so a pattern never thinks about screens or pixel density.
 */
export const ART_HEIGHT = 630;

export interface Palette {
  bg: string;
  ink: string;
  dark: boolean;
  /** Line width multiplier. */
  weight: number;
  /** Ink opacity multiplier. */
  gain: number;
}

export type Theme = 'dark' | 'light';

export const palettes: Record<Theme, Palette> = {
  dark: { bg: '#171716', ink: '#f7ccab', dark: true, weight: 1, gain: 1 },
  // Dark marks on paper read thinner and paler than light marks on dark, so light mode draws heavier and darker.
  light: { bg: '#faf8f4', ink: '#6e4a30', dark: false, weight: 1.35, gain: 1.45 },
};

export interface Pointer {
  x: number;
  y: number;
  active: boolean;
}

export interface Frame {
  /** Seconds since the pattern started. */
  time: number;
  /** In art space. */
  pointer: Pointer;
  /** Drawing one still image: a pattern that builds up over time catches up at once. */
  still: boolean;
}

/**
 * Settings: the knobs every pattern answers to. Scale and detail mean something different in each pattern, which
 * names them (`Pattern.settings`); weight, ink, speed and grain work the same everywhere. 1 is each one's designed value.
 */
export interface Settings {
  /** The size of the pattern's features. */
  scale: number;
  /** How much of the pattern there is: levels, lines, cells or exposure. */
  detail: number;
  /** Line weight. */
  weight: number;
  /** How strong the ink is. */
  ink: number;
  /** How fast it moves. */
  speed: number;
  /** Film grain over the image, 0 for none. */
  grain: number;
}

export type SettingKey = keyof Settings;

export interface SettingSpec {
  label: string;
  min: number;
  max: number;
  step: number;
}

export const DEFAULT_SETTINGS: Settings = { scale: 1, detail: 1, weight: 1, ink: 1, speed: 1, grain: 0 };

/** Settings every pattern has, in the order a tool shows them after the pattern's own. */
export const SHARED_SETTINGS: Record<'weight' | 'ink' | 'speed' | 'grain', SettingSpec> = {
  weight: { label: 'Weight', min: 0.5, max: 2.5, step: 0.05 },
  ink: { label: 'Ink', min: 0.4, max: 1.6, step: 0.05 },
  speed: { label: 'Speed', min: 0, max: 3, step: 0.05 },
  grain: { label: 'Grain', min: 0, max: 1, step: 0.05 },
};

/** Fills in the designed value for any setting left out. */
export const resolveSettings = (s?: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, ...s });

/** The settings a pattern offers, its own first, each with its range. */
export function settingsFor(pattern: Pattern): [SettingKey, SettingSpec][] {
  const own = (['scale', 'detail'] as const).flatMap((k): [SettingKey, SettingSpec][] => (pattern.settings?.[k] ? [[k, pattern.settings[k]!]] : []));
  return [...own, ...(Object.entries(SHARED_SETTINGS) as [SettingKey, SettingSpec][])];
}

export interface PatternContext {
  gl: GL;
  seed: number;
  palette: Palette;
  settings: Settings;
  /** Art space size. */
  width: number;
  height: number;
  /** Device pixels per art unit. */
  scale: number;
  /** The pattern sets itself in type (patterns with `nativeAscii` only). */
  ascii: boolean;
  /** Binds the framebuffer the pattern's finished image goes to and sets the viewport. */
  bindOutput(): void;
}

export interface PatternInstance {
  draw(frame: Frame): void;
  dispose(): void;
}

export interface Pattern {
  id: string;
  label: string;
  /** One sentence on what moves, shown in Pattern Engine. */
  motion: string;
  /** Patterns that grow play once and rest; their still is the finished state. */
  grows?: boolean;
  /** When a pattern is shown still, the moment it is drawn at. */
  stillAt: number;
  /** Draws its own ASCII, computing a tone per glyph cell, instead of going through the shared ASCII pass. */
  nativeAscii?: boolean;
  /** What scale and detail mean in this pattern, and their ranges. A pattern leaves out one it doesn't use. */
  settings?: { scale?: SettingSpec; detail?: SettingSpec };
  create(ctx: PatternContext): PatternInstance;
}

/** Uniforms every pattern shader can read. */
export const COMMON_GLSL = `
uniform vec2 uArt;      // art space size
uniform float uScale;   // device pixels per art unit
uniform float uTime;
uniform float uSeed;
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uPointer;  // art space xy, z = 1 when active
uniform float uWeight;  // line width multiplier for the palette
uniform float uGain;    // ink opacity multiplier for the palette
uniform float uSize;    // the scale setting
uniform float uDetail;  // the detail setting
uniform float uAmount;  // the ink setting
uniform float uGrain;   // the grain setting
// Coverage of a line from its distance in art units and its width in art units, antialiased over one device pixel.
float stroke(float dist, float width) {
  float w = max(width * uWeight * uScale, 1.0), d = dist * uScale;
  return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * min(1.0, width * uWeight * uScale);
}
`;

/** COMMON_GLSL plus helpers only fragment shaders can use. */
export const FRAGMENT_GLSL = `${COMMON_GLSL}
// A finished color with the grain setting laid over it: still noise, one value per device pixel.
vec4 finish(vec3 c) {
  float n = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return vec4(c + n * uGrain * 0.16, 1.0);
}
// Ink on paper at a coverage of 0 to 1.
// Gain lifts faint marks more than strong ones, so light mode gains weight without solid areas going flat.
vec4 paint(float a) { return finish(mix(uBg, uInk, 1.0 - pow(1.0 - clamp(a * uAmount, 0.0, 1.0), uGain))); }
// Fragment position in art space, y down.
vec2 artCoord() { return vec2(gl_FragCoord.x, uArt.y * uScale - gl_FragCoord.y) / uScale; }
// Coverage of the lines where a value crosses whole numbers (contours), using its screen-space rate of change.
float isoline(float v, float width) {
  float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5);
  float w = max(width * uWeight * uScale, 1.0);
  return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * min(1.0, width * uWeight * uScale);
}
`;

export function setCommon(gl: GL, p: Program, ctx: PatternContext, frame: Frame) {
  gl.uniform2f(p.u.uArt, ctx.width, ctx.height);
  gl.uniform1f(p.u.uScale, ctx.scale);
  gl.uniform1f(p.u.uTime, frame.time);
  gl.uniform1f(p.u.uSeed, ctx.seed % 97);
  gl.uniform3f(p.u.uBg, ...hexToRgb(ctx.palette.bg));
  gl.uniform3f(p.u.uInk, ...hexToRgb(ctx.palette.ink));
  gl.uniform3f(p.u.uPointer, frame.pointer.x, frame.pointer.y, frame.pointer.active ? 1 : 0);
  gl.uniform1f(p.u.uWeight, ctx.palette.weight * ctx.settings.weight);
  gl.uniform1f(p.u.uGain, ctx.palette.gain);
  gl.uniform1f(p.u.uSize, ctx.settings.scale);
  gl.uniform1f(p.u.uDetail, ctx.settings.detail);
  gl.uniform1f(p.u.uAmount, ctx.settings.ink);
  gl.uniform1f(p.u.uGrain, ctx.settings.grain);
}

/** Simplex noise (Ashima Arts / Stefan Gustavson, MIT) and a domain-warped field built on it. */
export const NOISE_GLSL = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float warpField(vec2 q, float z){
  vec2 w = vec2(snoise(vec3(q, z)), snoise(vec3(q + 5.2, z)));
  return 0.7 * snoise(vec3(q + 0.75 * w, z * 0.5)) + 0.3 * snoise(vec3(q * 2.1, z));
}
// A soft bump around the pointer, 0 to 1.
float pointerLens(vec2 p, float radius){ return uPointer.z * exp(-dot(p - uPointer.xy, p - uPointer.xy) / (radius * radius)); }
`;

/** A pattern that is one full-screen fragment shader. `body` writes `o` from art coordinates. */
export interface FieldHooks {
  /** Sets the pattern's own uniforms before each draw. */
  each?: (frame: Frame) => void;
  dispose?: () => void;
}

export function fieldPattern(body: string, extra = '', setup?: (gl: GL, p: Program, ctx: PatternContext) => FieldHooks) {
  return (ctx: PatternContext): PatternInstance => {
    const { gl } = ctx;
    const p = createProgram(gl, `#version 300 es
in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }`, `#version 300 es
precision highp float;
${FRAGMENT_GLSL}
${NOISE_GLSL}
${extra}
out vec4 o;
void main() {
  vec2 p = artCoord();
${body}
}`);
    const vao = fullscreenTriangle(gl, p);
    const hooks = setup?.(gl, p, ctx);
    return {
      draw(frame) {
        ctx.bindOutput();
        gl.useProgram(p.program);
        setCommon(gl, p, ctx, frame);
        hooks?.each?.(frame);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      },
      dispose() {
        gl.deleteProgram(p.program);
        gl.deleteVertexArray(vao);
        hooks?.dispose?.();
      },
    };
  };
}

/** Smooth start and stop, 0 to 1. */
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Deterministic random numbers from a seed (mulberry32). */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
