import { ERAS, SUN_PRESETS, type EraStory, type SunPreset } from '../_data/eras';
import { buildEraTextures, buildTerracottaBackCanvas } from './tileTextures';

export type EngineMode = 'wall' | 'inspect' | 'atelier' | 'crafting' | 'kiln' | 'cladding';

export interface TileHit {
  index: number;
  col: number;
  row: number;
}

interface TileSlot {
  index: number;
  col: number;
  row: number;
  x: number;
  y: number;
  /** 0..3 quadrant in 2x2 repeating pattern */
  quadCol: number;
  quadRow: number;
  /** Subtle per-tile hand-laid angle, depth & kiln warmth variation */
  jitterRotX: number;
  jitterRotY: number;
  jitterZ: number;
  kilnTint: number;
  /** Flip wave state */
  flipTime: number;
  flipDelay: number;
  flipping: boolean;
  /** 0 = texture A (prev), 1 = texture B (current) */
  texSlot: number;
  /** Hover lift spring 0..1 */
  hover: number;
  /** Pull-out interpolation 0..1 when inspected */
  pull: number;
}

interface SolidBox {
  pos: [number, number, number];
  scale: [number, number, number];
  color: [number, number, number];
  roughness: number;
  kind: 'stone' | 'mortar' | 'shutter' | 'glass' | 'iron' | 'lamp' | 'foliage' | 'flower' | 'roof';
}

// ============================================================================
// Minimal 3D Matrix Math (column-major Float32Array for WebGL2)
// ============================================================================

/** How far back the camera stands while the front is laid. */
const CLAD_CAMERA_DIST = 6.9;
/** Seconds for the fired tile to fly into the wall, before the rest begin around it. */
const CLAD_LANDS = 1.1;
/** When the rest begin, as the fired tile settles. */
const CLAD_SPREADS = 0.8;
/** The longest the laying takes to fill the frame; any longer wait is spent sealing it. */
const CLAD_LAYS = 8;
/** Seconds for one sealing pass across the front. */
const CLAD_SEALS = 2.8;
/** Seconds for one tile to be set in place. */
const CLAD_SETS = 0.55;
/** How far the laying spreads, a little past the wall's corners. */
const CLAD_FULL = 1.12;
/** Seconds the hurried laying takes to cross the whole wall. */
const CLAD_RUSH = 0.9;

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4LookAt(
  eye: [number, number, number],
  target: [number, number, number],
  up: [number, number, number],
): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx;
  m[1] = yx;
  m[2] = zx;
  m[3] = 0;
  m[4] = xy;
  m[5] = yy;
  m[6] = zy;
  m[7] = 0;
  m[8] = xz;
  m[9] = yz;
  m[10] = zz;
  m[11] = 0;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Compose(
  tx: number,
  ty: number,
  tz: number,
  rx: number,
  ry: number,
  sx: number,
  sy: number,
  sz: number,
): Float32Array {
  const cx = Math.cos(rx);
  const sxr = Math.sin(rx);
  const cy = Math.cos(ry);
  const syr = Math.sin(ry);

  // R = Ry * Rx
  const m = new Float32Array(16);
  m[0] = cy * sx;
  m[1] = 0;
  m[2] = -syr * sx;
  m[3] = 0;

  m[4] = syr * sxr * sy;
  m[5] = cx * sy;
  m[6] = cy * sxr * sy;
  m[7] = 0;

  m[8] = syr * cx * sz;
  m[9] = -sxr * sz;
  m[10] = cy * cx * sz;
  m[11] = 0;

  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  m[15] = 1;
  return m;
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ============================================================================
// Shaders (WebGL2 GLSL ES 3.00)
// ============================================================================

const SKY_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uKilnHeat;
out vec4 fragColor;

void main() {
  float h = clamp(vUv.y, 0.0, 1.0);
  vec3 col = mix(uSkyHorizon, uSkyTop, pow(h, 0.72));

  // Soft Atlantic atmospheric sun glow
  vec2 sunScreen = vec2(0.5 + uSunDir.x * 0.42, 0.42 + uSunDir.y * 0.48);
  float d = length((vUv - sunScreen) * vec2(1.4, 1.0));
  col += uSunColor * exp(-d * 3.6) * 0.3;

  // Distant atmospheric Lisbon hillside & Tagus mist silhouette near the lower horizon
  float hill1 = 0.24 + sin(vUv.x * 5.2 + 0.6) * 0.045 + sin(vUv.x * 13.0) * 0.014;
  float hill2 = 0.16 + cos(vUv.x * 4.1 - 0.8) * 0.035 + sin(vUv.x * 9.5) * 0.01;
  vec3 hillCol1 = mix(uSkyHorizon, uSkyTop, 0.42) * 0.72;
  vec3 hillCol2 = mix(uSkyHorizon, uSkyTop, 0.58) * 0.54;
  col = mix(col, hillCol1, smoothstep(hill1 + 0.008, hill1 - 0.004, vUv.y));
  col = mix(col, hillCol2, smoothstep(hill2 + 0.008, hill2 - 0.004, vUv.y));

  // Warm kiln glow ambience during firing
  col = mix(col, vec3(0.2, 0.08, 0.03), uKilnHeat * 0.75);

  // Subtle vignette for architectural depth
  float vig = 1.0 - smoothstep(0.58, 1.42, length((vUv - 0.5) * vec2(1.15, 1.0)));
  col *= mix(0.78, 1.0, vig);

  fragColor = vec4(col, 1.0);
}
`;

const TILE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aFaceType; // 0=front glaze, 1=glaze bevel, 2=clay side, 3=terracotta back

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform vec2 uQuadOffset; // 0 or 0.5 for 2x2 repeating atlas
uniform float uQuadScale; // 0.5 for 2x2 era atlas, 1.0 for 1x1 custom tile

out vec3 vWorldPos;
out vec3 vNormal;
out vec3 vTangent;
out vec3 vBitangent;
out vec2 vTileUv;
out vec2 vAtlasUv;
out float vFaceType;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;

  mat3 nMat = mat3(uModel);
  vNormal = normalize(nMat * aNormal);
  vTangent = normalize(nMat * vec3(1.0, 0.0, 0.0));
  vBitangent = normalize(nMat * vec3(0.0, 1.0, 0.0));

  vTileUv = aUv;
  vAtlasUv = uQuadOffset + aUv * uQuadScale;
  vFaceType = aFaceType;

  gl_Position = uViewProj * wp;
}
`;

const TILE_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec3 vTangent;
in vec3 vBitangent;
in vec2 vTileUv;
in vec2 vAtlasUv;
in float vFaceType;

uniform sampler2D uAlbedo;
uniform sampler2D uNormalMap;
uniform sampler2D uBackTex;

uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform vec3 uAmbientColor;
uniform float uRoughness;
uniform float uVitrified;      // 0 = raw matte bisque clay, 1 = fired glossy tin glaze
uniform float uKilnHeat;       // 0..1 dramatic 1020C kiln glow wave (per-tile localized)
uniform float uHighlight;      // subtle hover/inspect glow
uniform float uGleam;          // wet glaze catching the light as the joints are sealed
uniform float uDimFactor;      // dims background wall gently during inspection
uniform float uKilnTint;       // -1..1 organic per-tile firing warmth variation
uniform float uTime;           // elapsed seconds for gentle swaying dappled shadows
uniform float uLampGlow;       // 0..1 warm Lisbon wrought-iron streetlamp glow at twilight
uniform vec4 uWindowBounds;    // (minX, minY, maxX, maxY) for cast architectural shadow

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L + V);

  vec3 baseCol = vec3(0.92, 0.89, 0.83);
  float rough = uRoughness;
  float specStrength = 1.0;

  if (vFaceType < 0.5) {
    // --- Front glazed ceramic face ---
    vec3 texCol = texture(uAlbedo, vAtlasUv).rgb;
    vec3 mapN = texture(uNormalMap, vAtlasUv).rgb * 2.0 - 1.0;
    vec3 T = normalize(vTangent);
    vec3 B = normalize(vBitangent);
    // Stronger relief normal response so raking Atlantic light sculpts every facet
    N = normalize(T * (mapN.x * 1.25) + B * (mapN.y * 1.25) + N * mapN.z);

    // Subtle organic kiln warmth & shade shift per hand-fired tile
    texCol *= vec3(1.0 + uKilnTint * 0.032, 1.0 + uKilnTint * 0.012, 1.0 - uKilnTint * 0.028);

    // Subtle grout-edge ambient occlusion around the tile perimeter
    float edgeDist = min(min(vTileUv.x, 1.0 - vTileUv.x), min(vTileUv.y, 1.0 - vTileUv.y));
    float edgeAo = smoothstep(0.0, 0.065, edgeDist);
    texCol *= mix(0.84, 1.0, edgeAo);

    // Unfired raw bisque looks chalkier, paler, and matte; firing deepens oxides & turns glossy
    float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
    vec3 rawBisque = mix(vec3(luma), texCol, 0.42) * 0.92 + vec3(0.08, 0.06, 0.04);
    baseCol = mix(rawBisque, texCol, uVitrified);
    rough = mix(0.86, clamp(uRoughness + uKilnTint * 0.035, 0.08, 0.45), uVitrified);
    specStrength = mix(0.12, 1.35, uVitrified);

    // Delicate vintage ceramic craquelure network when vitrified
    float c1 = sin(vTileUv.x * 29.0 + sin(vTileUv.y * 18.0 + uKilnTint * 6.0) * 1.5);
    float c2 = cos(vTileUv.y * 27.0 - cos(vTileUv.x * 21.0 - uKilnTint * 4.0) * 1.3);
    float crazeLine = smoothstep(0.038, 0.0, abs(c1 * c2)) * 0.055 * uVitrified;
    baseCol -= vec3(crazeLine);
  } else if (vFaceType < 1.5) {
    // --- Chamfered tin-glaze bevel rim ---
    baseCol = mix(vec3(0.84, 0.78, 0.70), vec3(0.95, 0.91, 0.84), uVitrified);
    rough = mix(0.82, 0.12, uVitrified);
    specStrength = mix(0.14, 1.45, uVitrified);
  } else if (vFaceType < 2.5) {
    // --- Exposed unglazed terracotta clay edge ---
    baseCol = vec3(0.68, 0.38, 0.25);
    rough = 0.9;
    specStrength = 0.06;
  } else {
    // --- Terracotta tardoz back with workshop stamp ---
    // The back's own UVs already read left to right once the tile has turned over.
    baseCol = texture(uBackTex, vTileUv).rgb;
    rough = 0.88;
    specStrength = 0.08;
  }

  // Soft dappled Lisbon jacaranda canopy shadows drifting gently across the infinite ceramic wall
  float shadow = 1.0;
  if (vWorldPos.z < 0.35) {
    float sunDay = smoothstep(0.42, 0.95, uSunIntensity);
    vec2 breeze = vec2(sin(uTime * 0.55 + vWorldPos.y * 0.35) * 0.16, cos(uTime * 0.44 + vWorldPos.x * 0.28) * 0.09);
    vec2 canopyPos = vWorldPos.xy + breeze - L.xy * 0.7;
    float canopyMask = smoothstep(0.5, -4.6, canopyPos.x) * smoothstep(-2.2, 2.8, canopyPos.y);
    float leaves = sin(canopyPos.x * 2.1 + sin(canopyPos.y * 1.9)) * cos(canopyPos.y * 2.4 - cos(canopyPos.x * 1.7));
    float dapple = smoothstep(0.06, 0.62, leaves) * canopyMask * 0.34 * sunDay;
    shadow *= (1.0 - dapple);
  }

  // Dual-lobe PBR Ceramic Lighting: diffuse + ceramic body sheen + sharp clearcoat tin-glaze glint
  float NdotL = max(dot(N, L), 0.0);
  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);

  float hemi = N.y * 0.5 + 0.5;
  vec3 streetBounce = mix(vec3(0.32, 0.25, 0.19), uAmbientColor, hemi);
  vec3 diffuse = baseCol * (streetBounce * 0.68 + uSunColor * NdotL * uSunIntensity * shadow * 0.96);

  // Broad ceramic body specular + crisp glassy tin-glaze clearcoat highlight (energy-balanced to preserve pigment depth)
  float fresnel = 0.04 + 0.96 * pow(1.0 - NdotV, 4.6);
  float bodyPow = mix(64.0, 10.0, rough);
  float coatPow = mix(220.0, 28.0, rough * rough);
  float bodySpec = pow(NdotH, bodyPow) * 0.22;
  float coatSpec = pow(NdotH, coatPow) * 0.68;
  vec3 specular = uSunColor * (bodySpec + coatSpec) * specStrength * uSunIntensity * shadow * (0.28 + fresnel * 1.15) * NdotL;

  // Grazing sky/sun reflection across the glossy tin-glaze surface
  vec3 envGlint = mix(uAmbientColor * 0.95, uSunColor, 0.42) * fresnel * (1.0 - rough) * 0.28;

  // Subtle warm Lisbon streetlamp reflection washing across the wall at twilight
  vec3 lampPos = vec3(-3.8, 2.6, 2.2);
  vec3 toLamp = lampPos - vWorldPos;
  float lampDist = length(toLamp);
  vec3 lampDir = toLamp / max(0.001, lampDist);
  float lampAtten = uLampGlow / (1.0 + lampDist * lampDist * 0.12);
  float lampDiff = max(dot(N, lampDir), 0.0);
  vec3 lampHalf = normalize(lampDir + V);
  float lampSpec = pow(max(dot(N, lampHalf), 0.0), mix(140.0, 18.0, rough)) * 0.72 * (1.0 - rough);
  vec3 lampLight = vec3(1.0, 0.62, 0.24) * (baseCol * lampDiff * 0.95 + lampSpec) * lampAtten;

  vec3 color = diffuse + specular + envGlint + lampLight;

  // Dramatic 1020C kiln firing glow wave
  if (uKilnHeat > 0.005) {
    float edgeGlow = 0.45 + 0.55 * smoothstep(0.15, 0.65, length(vTileUv - 0.5));
    vec3 ember = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.84, 0.42), uKilnHeat * edgeGlow);
    color = mix(color, color * 0.55 + ember * 1.15, uKilnHeat * 0.85);
  }

  // Subtle hover lift luminance & background dimming during inspection
  color *= (1.0 + uHighlight * 0.1);
  color += vec3(1.0, 0.95, 0.86) * uGleam * 0.16;
  color *= 1.0 + uGleam * 0.12;
  color *= mix(1.0, 0.62, uDimFactor);

  // Filmic ACES-like tone mapping + gamma
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

  fragColor = vec4(color, 1.0);
}
`;

const SOLID_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vWorldPos;
out vec3 vNormal;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(mat3(uModel) * aNormal);
  gl_Position = uViewProj * wp;
}
`;

const SOLID_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
uniform vec3 uColor;
uniform float uRoughness;
uniform float uIsGlass;
uniform float uIsLamp;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform vec3 uAmbientColor;
uniform float uDimFactor;
uniform float uKilnHeat;
uniform float uWindowGlow;
out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L + V);

  float NdotL = max(dot(N, L), 0.0);
  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);

  // Fine stone grain on rough limestone/mortar only (keeps painted wooden shutters crisp and band-free)
  float fineGrain = fract(sin(dot(floor(vWorldPos.xy * 42.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  vec3 col = uColor + vec3(fineGrain * 0.025 * smoothstep(0.62, 0.85, uRoughness));

  float hemi = N.y * 0.5 + 0.5;
  vec3 amb = mix(vec3(0.24, 0.20, 0.18), uAmbientColor, hemi);
  vec3 lit = col * (amb * 0.65 + uSunColor * NdotL * uSunIntensity * 0.85);

  if (uIsLamp > 0.5) {
    // Glowing Lisbon wrought-iron streetlamp lantern glass
    vec3 warmBulb = mix(vec3(0.86, 0.82, 0.74), vec3(1.0, 0.78, 0.36) * 2.2, uWindowGlow);
    lit = warmBulb;
  } else if (uIsGlass > 0.5) {
    float fresnel = 0.08 + 0.92 * pow(1.0 - NdotV, 3.0);
    float spec = pow(NdotH, 110.0) * 1.1 * uSunIntensity;
    // Angled Lisbon sky reflection in window glass + warm amber interior apartment lamp at twilight
    vec3 skyRefl = mix(uAmbientColor * 0.8, uSunColor, smoothstep(-0.2, 0.85, vWorldPos.y * 0.35 + 0.3));
    float lampFalloff = exp(-length((vWorldPos.xy - vec2(2.6, 0.15)) * vec2(0.75, 0.55)) * 1.1);
    vec3 interiorGlow = mix(vec3(0.55, 0.24, 0.06), vec3(1.0, 0.58, 0.16), lampFalloff) * 0.72 * uWindowGlow;
    lit = mix(vec3(0.04, 0.06, 0.1) + interiorGlow, skyRefl, fresnel * 0.52) + uSunColor * spec;
  } else {
    float specPow = mix(64.0, 8.0, uRoughness);
    lit += uSunColor * pow(NdotH, specPow) * (1.0 - uRoughness) * 0.18 * uSunIntensity * NdotL;
  }

  lit = mix(lit, lit * 0.45 + vec3(0.9, 0.35, 0.08) * 0.28, uKilnHeat * 0.7);
  lit *= mix(1.0, 0.58, uDimFactor);

  lit = (lit * (2.51 * lit + 0.03)) / (lit * (2.43 * lit + 0.59) + 0.14);
  lit = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(lit, 1.0);
}
`;

// ============================================================================
// Geometry Builders
// ============================================================================

/**
 * Builds a real 3D chamfered ceramic tile mesh with front glaze, 4 beveled glaze edges,
 * 4 terracotta clay sides, and a terracotta tardoz back face.
 */
function buildBeveledTileGeometry(): { vertices: Float32Array; indices: Uint16Array } {
  const verts: number[] = [];
  const inds: number[] = [];
  let vOffset = 0;

  const pushQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    uv0: [number, number],
    uv1: [number, number],
    uv2: [number, number],
    uv3: [number, number],
    faceType: number,
  ) => {
    const ux = p1[0] - p0[0];
    const uy = p1[1] - p0[1];
    const uz = p1[2] - p0[2];
    const vx = p3[0] - p0[0];
    const vy = p3[1] - p0[1];
    const vz = p3[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    const pts = [p0, p1, p2, p3];
    const uvs = [uv0, uv1, uv2, uv3];
    for (let i = 0; i < 4; i++) {
      verts.push(pts[i][0], pts[i][1], pts[i][2], nx, ny, nz, uvs[i][0], uvs[i][1], faceType);
    }
    inds.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
    vOffset += 4;
  };

  const hw = 0.494; // half width
  const bw = 0.464; // inner glazed face half width (chamfered rim)
  const zFront = 0.072;
  const zBevel = 0.046;
  const zBack = -0.068;

  // Front glazed face (faceType = 0)
  pushQuad(
    [-bw, -bw, zFront],
    [bw, -bw, zFront],
    [bw, bw, zFront],
    [-bw, bw, zFront],
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
    0,
  );

  // 4 chamfered ceramic bevel edges (faceType = 1)
  pushQuad([-hw, bw, zBevel], [-bw, bw, zFront], [bw, bw, zFront], [hw, bw, zBevel], [0, 0], [0, 0], [1, 0], [1, 0], 1);
  pushQuad([hw, -bw, zBevel], [bw, -bw, zFront], [-bw, -bw, zFront], [-hw, -bw, zBevel], [0, 1], [0, 1], [1, 1], [1, 1], 1);
  pushQuad([-hw, -bw, zBevel], [-bw, -bw, zFront], [-bw, bw, zFront], [-hw, bw, zBevel], [0, 1], [0, 1], [0, 0], [0, 0], 1);
  pushQuad([hw, bw, zBevel], [bw, bw, zFront], [bw, -bw, zFront], [hw, -bw, zBevel], [1, 0], [1, 0], [1, 1], [1, 1], 1);

  // 4 terracotta clay sides (faceType = 2)
  pushQuad([-hw, hw, zBack], [-hw, bw, zBevel], [hw, bw, zBevel], [hw, hw, zBack], [0, 0], [0, 1], [1, 1], [1, 0], 2);
  pushQuad([hw, -hw, zBack], [hw, -bw, zBevel], [-hw, -bw, zBevel], [-hw, -hw, zBack], [0, 0], [0, 1], [1, 1], [1, 0], 2);
  pushQuad([-hw, -hw, zBack], [-hw, -bw, zBevel], [-hw, bw, zBevel], [-hw, hw, zBack], [0, 0], [0, 1], [1, 1], [1, 0], 2);
  pushQuad([hw, hw, zBack], [hw, bw, zBevel], [hw, -bw, zBevel], [hw, -hw, zBack], [0, 0], [0, 1], [1, 1], [1, 0], 2);

  // Back terracotta tardoz face (faceType = 3)
  pushQuad(
    [hw, -hw, zBack],
    [-hw, -hw, zBack],
    [-hw, hw, zBack],
    [hw, hw, zBack],
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
    3,
  );

  return { vertices: new Float32Array(verts), indices: new Uint16Array(inds) };
}

function buildUnitCubeGeometry(): { vertices: Float32Array; indices: Uint16Array } {
  const verts: number[] = [];
  const inds: number[] = [];
  let vOffset = 0;

  const face = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    n: [number, number, number],
  ) => {
    for (const p of [p0, p1, p2, p3]) {
      verts.push(p[0], p[1], p[2], n[0], n[1], n[2]);
    }
    inds.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
    vOffset += 4;
  };

  const s = 0.5;
  face([-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s], [0, 0, 1]);
  face([s, -s, -s], [-s, -s, -s], [-s, s, -s], [s, s, -s], [0, 0, -1]);
  face([-s, s, s], [s, s, s], [s, s, -s], [-s, s, -s], [0, 1, 0]);
  face([-s, -s, -s], [s, -s, -s], [s, -s, s], [-s, -s, s], [0, -1, 0]);
  face([s, -s, s], [s, -s, -s], [s, s, -s], [s, s, s], [1, 0, 0]);
  face([-s, -s, -s], [-s, -s, s], [-s, s, s], [-s, s, -s], [-1, 0, 0]);

  return { vertices: new Float32Array(verts), indices: new Uint16Array(inds) };
}

// ============================================================================
// WebGL2 Architectural Facade Engine
// ============================================================================

/** The opened tile's middle and how large it looks, in CSS pixels on the canvas. */
export interface TileSpot {
  x: number;
  y: number;
  size: number;
}

/** Where the camera alone puts the opened tile, as shares of the canvas's height: its size, and its middle from the top. */
export const HERO = { size: 0.51, middle: 0.324 };

export class WebGLFacadeEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private rafId = 0;
  /** Whether it draws: only while some of it is on screen (setRunning). */
  private running = true;
  /** The canvas changed size since it was last measured. Measuring every frame would make the page lay itself out. */
  private sizeDirty = true;
  private sizeWatch: ResizeObserver | null = null;
  private lastTime = 0;
  private elapsedTime = 0;
  private disposed = false;

  // Programs
  private skyProg: WebGLProgram;
  private tileProg: WebGLProgram;
  private solidProg: WebGLProgram;

  // VAOs & index counts
  private skyVao: WebGLVertexArrayObject;
  private tileVao: WebGLVertexArrayObject;
  private tileIndexCount = 0;
  private cubeVao: WebGLVertexArrayObject;
  private cubeIndexCount = 0;

  // Textures
  private eraTextures: Map<string, { albedo: WebGLTexture; normal: WebGLTexture; singleTile?: boolean }> = new Map();
  private customAlbedoTex: WebGLTexture;
  private customNormalTex: WebGLTexture;
  private backTex: WebGLTexture;

  // Facade grid (13x9 edge-to-edge infinite ceramic wall — zero blocky 3D props)
  private readonly cols = 13;
  private readonly rows = 9;
  private readonly pitch = 1.028;
  private windowBounds: [number, number, number, number] = [99, 99, 99, 99];
  private tiles: TileSlot[] = [];
  private archBoxes: SolidBox[] = [];

  // Visual state
  private mode: EngineMode = 'wall';
  private transparentBg = false;
  private heroOnly = false;
  private activeSourceId: string = ERAS[0].id;
  private prevSourceId: string = ERAS[0].id;
  private activeRoughness = ERAS[0].roughness;
  private prevRoughness = ERAS[0].roughness;
  private shutterColor: [number, number, number] = hexToRgb01(ERAS[0].shutterHex);
  private targetShutterColor: [number, number, number] = hexToRgb01(ERAS[0].shutterHex);
  private stoneColor: [number, number, number] = hexToRgb01(ERAS[0].stoneHex);
  private targetStoneColor: [number, number, number] = hexToRgb01(ERAS[0].stoneHex);

  // Sun lighting
  private sunDir: [number, number, number] = [...SUN_PRESETS[1].sunDir];
  private targetSunDir: [number, number, number] = [...SUN_PRESETS[1].sunDir];
  private sunColor: [number, number, number] = [...SUN_PRESETS[1].sunColor];
  private targetSunColor: [number, number, number] = [...SUN_PRESETS[1].sunColor];
  private sunIntensity = SUN_PRESETS[1].sunIntensity;
  private targetSunIntensity = SUN_PRESETS[1].sunIntensity;
  private skyTop: [number, number, number] = [...SUN_PRESETS[1].skyTop];
  private targetSkyTop: [number, number, number] = [...SUN_PRESETS[1].skyTop];
  private skyHorizon: [number, number, number] = [...SUN_PRESETS[1].skyHorizon];
  private targetSkyHorizon: [number, number, number] = [...SUN_PRESETS[1].skyHorizon];
  private ambientColor: [number, number, number] = [...SUN_PRESETS[1].ambientColor];
  private targetAmbientColor: [number, number, number] = [...SUN_PRESETS[1].ambientColor];
  private windowGlow = 0.12;
  private targetWindowGlow = 0.12;

  // Camera & interaction (starts intimate on the sunlit glaze, glides gently into edge-to-edge ceramic immersion)
  private camYaw = -0.14;
  private targetCamYaw = 0.04;
  private camPitch = -0.08;
  private targetCamPitch = -0.02;
  private camDist = 5.4;
  private targetCamDist = 6.9;
  private camTargetX = -0.5;
  private targetCamTargetX = 0.0;
  private camTargetY = -0.2;
  private targetCamTargetY = 0.0;
  private pointerX = 0;
  private pointerY = 0;

  // Inspection, crafting & localized diagonal kiln firing wave
  private hoveredTileIndex = -1;
  private inspectedTileIndex = -1;
  private inspectRotX = 0.08;
  private targetInspectRotX = 0.08;
  private inspectRotY = -0.22;
  private targetInspectRotY = -0.22;
  private inspectSwayTime = 0;
  private inspectEntrance = 1; // 0..1 smooth physical pop-out scale/glide when pulling a tile from a house
  private spot: TileSpot | null = null; // null where the camera puts it
  private targetSpot: TileSpot | null = null;
  private vitrified = 1;
  private targetVitrified = 1;
  private kilnTimer = -1;
  private kilnHeat = 0;
  private kilnWaveProgress = -1; // -1 inactive; 0..1 sweeps diagonally across the facade
  private claddingTimer = -1;
  /** The fired tile, landing first in the middle of the wall; the rest spread out from it. */
  private cladSeed = -1;
  /** Where the fired tile was when laying began, so it flies from there into its place. */
  private cladFrom = { x: 0, y: 0.44, z: 2.95, rx: 0.08, ry: -0.22, s: 1.24 };
  /** How long the laying should take to reach the wall's edges, if nothing hurries it. */
  private cladEase = 5;
  /** When the house was ready and the laying was hurried to finish, and how far it had spread then. */
  private cladRush: { at: number; front: number } | null = null;
  /** Half the wall the camera sees while laying, so the laying is paced to what's on screen, not the whole wall. */
  private cladSeen = { w: 4, h: 2.6 };
  /** When the frame is whole, after which the front is sealed, pass after pass, until the house is ready. */
  private cladLaidAt = Infinity;    // >= 0 lays newly fired tiles row-by-row onto the facade in 3D

  // Cached camera position for ray picking
  private lastCamPos: [number, number, number] = [0, 0, 7.6];

  constructor(
    canvas: HTMLCanvasElement,
    initialEraId: string,
    initialSun: SunPreset,
    options?: { transparentBg?: boolean; heroOnly?: boolean },
  ) {
    this.canvas = canvas;
    this.transparentBg = Boolean(options?.transparentBg);
    this.heroOnly = Boolean(options?.heroOnly);
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: this.transparentBg,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      throw new Error('WebGL2 is unavailable in this browser.');
    }
    this.gl = gl;

    this.skyProg = this.createProgram(SKY_VS, SKY_FS);
    this.tileProg = this.createProgram(TILE_VS, TILE_FS);
    this.solidProg = this.createProgram(SOLID_VS, SOLID_FS);

    this.skyVao = gl.createVertexArray()!;

    // Tile mesh VAO
    const tileGeom = buildBeveledTileGeometry();
    this.tileIndexCount = tileGeom.indices.length;
    this.tileVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.tileVao);
    const tileVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, tileVbo);
    gl.bufferData(gl.ARRAY_BUFFER, tileGeom.vertices, gl.STATIC_DRAW);
    const stride = 9 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 8 * 4);
    const tileIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tileIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tileGeom.indices, gl.STATIC_DRAW);

    // Cube mesh VAO for limestone architectural framing & shutters
    const cubeGeom = buildUnitCubeGeometry();
    this.cubeIndexCount = cubeGeom.indices.length;
    this.cubeVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.cubeVao);
    const cubeVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, cubeVbo);
    gl.bufferData(gl.ARRAY_BUFFER, cubeGeom.vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 6 * 4, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 6 * 4, 3 * 4);
    const cubeIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cubeIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cubeGeom.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    // Build textures for all 5 historical eras + terracotta back + blank custom tile
    for (const era of ERAS) {
      const bundle = buildEraTextures(era);
      this.eraTextures.set(era.id, {
        albedo: this.uploadCanvasTexture(bundle.albedoCanvas, true),
        normal: this.uploadCanvasTexture(bundle.normalCanvas, false),
      });
    }
    this.backTex = this.uploadCanvasTexture(buildTerracottaBackCanvas(), true);
    this.customAlbedoTex = this.createEmptyTexture();
    this.customNormalTex = this.createEmptyTexture();

    // Initialize tile grid & architectural facade boxes
    this.buildFacadeLayout();

    // Apply initial era & sun
    const startEra = ERAS.find(e => e.id === initialEraId) ?? ERAS[0];
    this.activeSourceId = startEra.id;
    this.prevSourceId = startEra.id;
    this.activeRoughness = startEra.roughness;
    this.prevRoughness = startEra.roughness;
    this.shutterColor = hexToRgb01(startEra.shutterHex);
    this.targetShutterColor = [...this.shutterColor];
    this.stoneColor = hexToRgb01(startEra.stoneHex);
    this.targetStoneColor = [...this.stoneColor];
    this.setSunPreset(initialSun, true);

    this.resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.sizeWatch = new ResizeObserver(() => {
        this.sizeDirty = true;
      });
      this.sizeWatch.observe(canvas);
    }
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  /**
   * Draws only while some of it is on screen. A hidden canvas drawing every frame takes a phone's GPU from the street as
   * it scrolls. It picks up where it left off, since its spot and mode keep moving toward their targets once it runs.
   */
  setRunning(running: boolean) {
    if (running === this.running || this.disposed) return;
    this.running = running;
    cancelAnimationFrame(this.rafId);
    if (running) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  private createShader(type: number, source: string): WebGLShader {
    const { gl } = this;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
  }

  private createProgram(vsSrc: string, fsSrc: string): WebGLProgram {
    const { gl } = this;
    const vs = this.createShader(gl.VERTEX_SHADER, vsSrc);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(prog);
      throw new Error(`Program link error: ${info}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  private createEmptyTexture(): WebGLTexture {
    const { gl } = this;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([240, 235, 224, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private uploadCanvasTexture(canvas: HTMLCanvasElement, mipmap: boolean): WebGLTexture {
    const { gl } = this;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    if (mipmap) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private buildFacadeLayout() {
    this.tiles = [];
    const halfW = ((this.cols - 1) * this.pitch) / 2;
    const halfH = ((this.rows - 1) * this.pitch) / 2;

    let idx = 0;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * this.pitch - halfW;
        const y = halfH - row * this.pitch;
        const seed = Math.sin(col * 17.3 + row * 31.7) * 43758.5453;
        const r1 = seed - Math.floor(seed) - 0.5;
        const r2 = Math.sin(col * 41.1 + row * 11.9) * 0.5;

        this.tiles.push({
          index: idx++,
          col,
          row,
          x,
          y,
          quadCol: col % 2,
          quadRow: row % 2,
          jitterRotX: r1 * 0.018,
          jitterRotY: r2 * 0.02,
          jitterZ: r1 * 0.014,
          kilnTint: (r1 + r2) * 1.45,
          flipTime: 1,
          flipDelay: 0,
          flipping: false,
          texSlot: 1,
          hover: 0,
          pull: 0,
        });
      }
    }

    const wallW = this.cols * this.pitch + 4.0;
    const wallH = this.rows * this.pitch + 4.0;
    const mortar: [number, number, number] = [0.64, 0.6, 0.54];

    // Only the aged lime-mortar bed behind the grout joints — zero blocky architectural geometry
    this.archBoxes = [
      { pos: [0, 0, -0.2], scale: [wallW, wallH, 0.28], color: mortar, roughness: 0.94, kind: 'mortar' },
    ];
  }

  // ============================================================================
  // Public Control API
  // ============================================================================

  resize() {
    this.sizeDirty = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  setEra(era: EraStory, animateWave = true) {
    if (this.activeSourceId === era.id && animateWave) return;
    this.prevSourceId = this.activeSourceId;
    this.prevRoughness = this.activeRoughness;
    this.activeSourceId = era.id;
    this.activeRoughness = era.roughness;
    this.targetShutterColor = hexToRgb01(era.shutterHex);
    this.targetStoneColor = hexToRgb01(era.stoneHex);
    this.targetVitrified = 1.0;

    if (animateWave) {
      this.triggerFlipWave();
    } else {
      for (const t of this.tiles) {
        t.texSlot = 1;
        t.flipping = false;
        t.flipTime = 1;
      }
    }
  }

  setCustomMode(albedoCanvas: HTMLCanvasElement, normalCanvas: HTMLCanvasElement, vitrified: boolean, animateWave = false) {
    this.updateCustomTile(albedoCanvas, normalCanvas);
    if (this.activeSourceId !== 'custom') {
      this.prevSourceId = this.activeSourceId;
      this.prevRoughness = this.activeRoughness;
      this.activeSourceId = 'custom';
      this.activeRoughness = 0.15;
      if (animateWave) {
        this.triggerFlipWave();
      } else {
        for (const t of this.tiles) {
          t.texSlot = 1;
          t.flipping = false;
          t.flipTime = 1;
        }
      }
    }
    this.targetVitrified = vitrified ? 1.0 : 0.0;
  }

  updateCustomTile(albedoCanvas: HTMLCanvasElement, normalCanvas: HTMLCanvasElement) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.customAlbedoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, albedoCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    gl.bindTexture(gl.TEXTURE_2D, this.customNormalTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, normalCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  triggerFlipWave() {
    for (const t of this.tiles) {
      t.texSlot = 0;
      t.flipping = true;
      t.flipTime = 0;
      t.flipDelay = (t.col * 0.048 + t.row * 0.036);
    }
  }

  triggerKilnFire(onComplete?: () => void) {
    this.mode = 'kiln';
    this.kilnTimer = 0;
    this.kilnWaveProgress = 0;
    this.targetVitrified = 0;
    this.vitrified = 0;
    if (this.heroOnly) {
      this.inspectedTileIndex = Math.floor(this.tiles.length * 0.42);
      this.targetInspectRotX = 0.08;
      this.targetInspectRotY = -0.22;
      this.inspectRotX = 0.2;
      this.inspectRotY = -0.65;
      this.inspectEntrance = 0.001;
      this.targetCamYaw = 0;
      this.targetCamPitch = 0;
      this.targetCamDist = 6.2;
      this.targetCamTargetX = 0;
      this.targetCamTargetY = 0;
    } else {
      this.targetCamYaw = 0.06;
      this.targetCamPitch = -0.02;
      this.targetCamDist = 7.4;
      this.targetCamTargetX = 0.12;
      this.targetCamTargetY = 0.12;
    }
    if (onComplete) {
      window.setTimeout(() => {
        if (!this.disposed) onComplete();
      }, 2900);
    }
  }

  /**
   * Lays the fired tile into the middle of the wall, then the rest outward from it. The laying fills about
   * `expectedSeconds`, slowing as it nears the edges so it's never finished and waiting; `finishCladding` hurries it.
   */
  startCladdingAnimation(expectedSeconds = 12) {
    const hero = this.tiles[this.inspectedTileIndex];
    this.cladFrom = {
      x: 0,
      y: 0.44,
      z: 2.95,
      rx: this.inspectRotX,
      ry: this.inspectRotY,
      s: hero ? lerp(0.52, 1.24, smoothstep(0, 1, this.inspectEntrance)) : 1.24,
    };
    // The tile nearest the middle of the frame.
    let best = Infinity;
    for (const tile of this.tiles) {
      const d = tile.x * tile.x + tile.y * tile.y;
      if (d < best) {
        best = d;
        this.cladSeed = tile.index;
      }
    }
    // Laid at a pace that reads as careful work, never slower; a longer wait is spent sealing what's laid.
    this.cladEase = Math.max(1.5, (Math.min(expectedSeconds, CLAD_LAYS) - CLAD_SPREADS) / 2.2);
    const seenH = CLAD_CAMERA_DIST * Math.tan((21 * Math.PI) / 180);
    this.cladSeen = { w: seenH * (this.canvas.width / Math.max(1, this.canvas.height)), h: seenH };
    this.cladRush = null;
    this.cladLaidAt = this.cladReaches(1) + CLAD_SETS;
    // The fired tile is drawn as the seed now, so no other tile is still out of the wall.
    for (const tile of this.tiles) tile.pull = 0;
    this.cladRush = null;
    this.heroOnly = false;
    this.mode = 'cladding';
    this.claddingTimer = 0;
    this.vitrified = 1.0;
    this.targetVitrified = 1.0;
    this.kilnHeat = 0;
    this.kilnTimer = -1;
    this.kilnWaveProgress = -1;
    this.inspectedTileIndex = -1;
    this.targetCamYaw = 0.05;
    this.targetCamPitch = -0.02;
    this.targetCamDist = CLAD_CAMERA_DIST;
    this.targetCamTargetX = 0;
    this.targetCamTargetY = 0;
  }

  /** The house is ready: the laying finishes quickly. Returns about how many milliseconds until the wall is whole. */
  finishCladding(): number {
    if (this.mode !== 'cladding' || this.claddingTimer < 0) return 0;
    if (!this.cladRush) this.cladRush = { at: this.claddingTimer, front: this.cladFront(this.claddingTimer) };
    return Math.max(0, (CLAD_FULL - this.cladRush.front) * CLAD_RUSH + CLAD_SETS) * 1000;
  }

  /** Takes the finished wall down once it's out of sight, unless something else is being shown by then. */
  clearCladding() {
    if (this.mode !== 'cladding') return;
    this.setHeroOnly(true);
    this.setMode('wall');
  }

  /** How far the laying has spread from the middle, 0 to CLAD_FULL, at a time since it began. */
  private cladFront(t: number): number {
    const since = Math.max(0, t - CLAD_SPREADS);
    const natural = CLAD_FULL * (1 - Math.exp(-since / this.cladEase));
    if (!this.cladRush) return natural;
    return Math.max(natural, this.cladRush.front + (t - this.cladRush.at) / CLAD_RUSH);
  }

  /** When the laying reaches a tile that far from the middle. */
  private cladReaches(d: number): number {
    const rush = this.cladRush;
    if (rush && d > rush.front) return rush.at + (d - rush.front) * CLAD_RUSH;
    if (d >= CLAD_FULL) return Infinity;
    return CLAD_SPREADS - this.cladEase * Math.log(1 - d / CLAD_FULL);
  }

  setSunPreset(preset: SunPreset, instant = false) {
    this.targetSunDir = [...preset.sunDir];
    this.targetSunColor = [...preset.sunColor];
    this.targetSunIntensity = preset.sunIntensity;
    this.targetSkyTop = [...preset.skyTop];
    this.targetSkyHorizon = [...preset.skyHorizon];
    this.targetAmbientColor = [...preset.ambientColor];
    this.targetWindowGlow = preset.id === 'dusk' || preset.id === 'night' ? 1.0 : preset.id === 'golden' ? 0.24 : 0.0;
    if (instant) {
      this.sunDir = [...preset.sunDir];
      this.sunColor = [...preset.sunColor];
      this.sunIntensity = preset.sunIntensity;
      this.skyTop = [...preset.skyTop];
      this.skyHorizon = [...preset.skyHorizon];
      this.ambientColor = [...preset.ambientColor];
      this.windowGlow = this.targetWindowGlow;
    }
  }

  setMode(mode: EngineMode, tileIndex = -1) {
    this.mode = mode;
    if (mode === 'wall') {
      this.inspectedTileIndex = -1;
      this.targetCamYaw = 0.04;
      this.targetCamPitch = -0.02;
      this.targetCamDist = 6.9;
      this.targetCamTargetX = 0.0;
      this.targetCamTargetY = 0.0;
    } else if (mode === 'inspect') {
      this.inspectedTileIndex = tileIndex >= 0 ? tileIndex : Math.floor(this.tiles.length * 0.42);
      this.targetInspectRotX = 0.1;
      this.targetInspectRotY = -0.28;
      this.inspectRotX = 0.24;
      this.inspectRotY = -0.78;
      this.inspectSwayTime = 0.001;
      this.inspectEntrance = 0.001;
      this.targetCamYaw = 0.0;
      this.targetCamPitch = 0.0;
      this.targetCamDist = 6.2;
      this.targetCamTargetX = 0.0;
      this.targetCamTargetY = 0.0;
    } else if (mode === 'atelier') {
      this.inspectedTileIndex = -1;
      this.targetCamYaw = -0.22;
      this.targetCamPitch = -0.03;
      this.targetCamDist = 8.4;
      this.targetCamTargetX = -1.45;
      this.targetCamTargetY = 0.1;
    } else if (mode === 'crafting') {
      // Smoothly frame the sunlit facade while a living breathing wave plays during Gemini synthesis
      this.inspectedTileIndex = -1;
      this.targetCamYaw = 0.04;
      this.targetCamPitch = -0.02;
      this.targetCamDist = 8.2;
      this.targetCamTargetX = 0.1;
      this.targetCamTargetY = 0.15;
    }
  }

  setEraPhotoTexture(eraId: string, albedoSource: HTMLImageElement | HTMLCanvasElement, normalCanvas: HTMLCanvasElement) {
    const existing = this.eraTextures.get(eraId);
    const { gl } = this;
    if (existing) {
      gl.bindTexture(gl.TEXTURE_2D, existing.albedo);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, albedoSource);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

      gl.bindTexture(gl.TEXTURE_2D, existing.normal);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, normalCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      existing.singleTile = true;
    }
  }

  /** Glides the opened tile to a spot on the canvas, or with null back to where the camera puts it. */
  setSpot(to: TileSpot | null, instant = false) {
    this.targetSpot = to;
    if (instant || !to || !this.spot) this.spot = to && { ...to };
  }

  flipInspectedTile() {
    // Smoothly spin 180 degrees to show terracotta tardoz back or glazed front
    this.targetInspectRotY += Math.PI;
  }

  orbitBy(dx: number, dy: number) {
    if (this.mode === 'inspect') {
      this.targetInspectRotY += dx * 0.009;
      this.targetInspectRotX = clamp(this.targetInspectRotX + dy * 0.008, -1.1, 1.1);
    } else if (this.mode === 'wall' || this.mode === 'atelier') {
      this.targetCamYaw = clamp(this.targetCamYaw + dx * 0.0045, -0.52, 0.52);
      this.targetCamPitch = clamp(this.targetCamPitch + dy * 0.0038, -0.34, 0.34);
    }
  }

  zoomBy(delta: number) {
    if (this.mode !== 'wall') return;
    this.targetCamDist = clamp(this.targetCamDist + delta * 0.004, 4.2, 8.6);
  }

  setPointerNormalized(nx: number, ny: number) {
    this.pointerX = nx;
    this.pointerY = ny;
    if (this.mode === 'wall') {
      const hit = this.pickTileAtNdc(nx, ny);
      this.hoveredTileIndex = hit ? hit.index : -1;
    } else {
      this.hoveredTileIndex = -1;
    }
  }

  pickTileAtClientPoint(clientX: number, clientY: number): TileHit | null {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
    return this.pickTileAtNdc(nx, ny);
  }

  private pickTileAtNdc(nx: number, ny: number): TileHit | null {
    // Invert viewProj analytically via simple plane intersection at z = 0.05
    // Approximate ray from camera using current camera basis
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    const fov = (42 * Math.PI) / 180;
    const tanHalfFov = Math.tan(fov / 2);

    const eye = this.lastCamPos;
    const target: [number, number, number] = [this.camTargetX, this.camTargetY, 0];

    let fx = target[0] - eye[0];
    let fy = target[1] - eye[1];
    let fz = target[2] - eye[2];
    let fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl;
    fy /= fl;
    fz /= fl;

    // right = normalize(forward x up)
    let rx = fy * 0 - fz * 1;
    let ry = fz * 0 - fx * 0;
    let rz = fx * 1 - fy * 0;
    // up = (0, 1, 0): forward x (0,1,0) = (-fz, 0, fx)
    rx = -fz;
    ry = 0;
    rz = fx;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl;
    ry /= rl;
    rz /= rl;

    // trueUp = right x forward
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    const dx = fx + rx * (nx * aspect * tanHalfFov) + ux * (ny * tanHalfFov);
    const dy = fy + ry * (nx * aspect * tanHalfFov) + uy * (ny * tanHalfFov);
    const dz = fz + rz * (nx * aspect * tanHalfFov) + uz * (ny * tanHalfFov);

    if (Math.abs(dz) < 1e-4) return null;
    const t = (0.05 - eye[2]) / dz;
    if (t <= 0) return null;
    const hitX = eye[0] + dx * t;
    const hitY = eye[1] + dy * t;

    for (const tile of this.tiles) {
      if (Math.abs(hitX - tile.x) <= 0.49 && Math.abs(hitY - tile.y) <= 0.49) {
        return { index: tile.index, col: tile.col, row: tile.row };
      }
    }
    return null;
  }

  capturePngDataUrl(): string {
    return this.canvas.toDataURL('image/png');
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.sizeWatch?.disconnect();
  }

  // ============================================================================
  // Render Loop
  // ============================================================================

  private loop = (now: number) => {
    if (this.disposed || !this.running) return;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.elapsedTime += dt;
    const damp = 1 - Math.exp(-dt * 6.5);
    const slowDamp = 1 - Math.exp(-dt * 3.8);

    // Gentle cinematic orbit drift while Gemini is synthesizing or cladding the facade
    const craftingYaw =
      this.mode === 'crafting' || this.mode === 'cladding' ? Math.sin(this.elapsedTime * 0.55) * 0.1 : 0;
    const craftingPitch =
      this.mode === 'crafting' || this.mode === 'cladding' ? Math.cos(this.elapsedTime * 0.4) * 0.03 : 0;

    if (this.mode === 'cladding' && this.claddingTimer >= 0) {
      this.claddingTimer += dt;
    }

    // Subtle idle parallax in wall mode
    const parallaxYaw = this.mode === 'wall' ? this.pointerX * 0.055 : 0;
    const parallaxPitch = this.mode === 'wall' ? -this.pointerY * 0.038 : 0;

    this.camYaw = lerp(this.camYaw, this.targetCamYaw + parallaxYaw + craftingYaw, damp);
    this.camPitch = lerp(this.camPitch, this.targetCamPitch + parallaxPitch + craftingPitch, damp);
    this.camDist = lerp(this.camDist, this.targetCamDist, damp * 0.85);
    this.camTargetX = lerp(this.camTargetX, this.targetCamTargetX, damp * 0.85);
    this.camTargetY = lerp(this.camTargetY, this.targetCamTargetY, damp * 0.85);

    this.inspectRotX = lerp(this.inspectRotX, this.targetInspectRotX, damp * 1.15);
    this.inspectRotY = lerp(this.inspectRotY, this.targetInspectRotY, damp * 1.15);
    if (this.inspectSwayTime > 0 && this.inspectSwayTime < 2.2) {
      this.inspectSwayTime += dt;
    }
    if (this.spot && this.targetSpot) {
      for (const part of ['x', 'y', 'size'] as const) {
        this.spot[part] = lerp(this.spot[part], this.targetSpot[part], damp * 0.85);
      }
    }
    if (this.inspectEntrance < 1) {
      this.inspectEntrance = lerp(this.inspectEntrance, 1, 1 - Math.exp(-dt * 8.5));
      if (this.inspectEntrance > 0.998) this.inspectEntrance = 1;
    }

    // Localized diagonal 1020C kiln firing wave (2.9s: raw bisque flip -> diagonal amber kiln front -> full architectural pullback)
    if (this.kilnTimer >= 0) {
      this.kilnTimer += dt;
      const p = this.kilnTimer / 2.85;
      this.kilnWaveProgress = clamp((p - 0.12) / 0.72, 0, 1.35);
      // Ambient sky ember peaks gently while the front crosses mid-wall
      this.kilnHeat = Math.sin(clamp(p, 0, 1) * Math.PI) * 0.78;
      if (p > 0.58) {
        // Pull back smoothly across the infinite sunlit ceramic wall
        this.targetCamDist = 6.9;
        this.targetCamYaw = 0.04;
        this.targetCamPitch = -0.02;
        this.targetCamTargetX = 0.0;
        this.targetCamTargetY = 0.0;
      }
      if (p >= 1.0) {
        this.kilnHeat = 0;
        this.kilnTimer = -1;
        this.kilnWaveProgress = -1;
        this.vitrified = 1.0;
        this.targetVitrified = 1.0;
        if (this.heroOnly) {
          this.mode = 'inspect';
        } else {
          this.setMode('wall');
        }
      }
    } else {
      this.vitrified = lerp(this.vitrified, this.targetVitrified, slowDamp);
    }

    // Lerp architectural colors & sun lighting smoothly
    for (let i = 0; i < 3; i++) {
      this.shutterColor[i] = lerp(this.shutterColor[i], this.targetShutterColor[i], slowDamp);
      this.stoneColor[i] = lerp(this.stoneColor[i], this.targetStoneColor[i], slowDamp);
      this.sunDir[i] = lerp(this.sunDir[i], this.targetSunDir[i], slowDamp);
      this.sunColor[i] = lerp(this.sunColor[i], this.targetSunColor[i], slowDamp);
      this.skyTop[i] = lerp(this.skyTop[i], this.targetSkyTop[i], slowDamp);
      this.skyHorizon[i] = lerp(this.skyHorizon[i], this.targetSkyHorizon[i], slowDamp);
      this.ambientColor[i] = lerp(this.ambientColor[i], this.targetAmbientColor[i], slowDamp);
    }
    this.sunIntensity = lerp(this.sunIntensity, this.targetSunIntensity, slowDamp);
    this.windowGlow = lerp(this.windowGlow, this.targetWindowGlow, slowDamp);

    // Update per-tile flip wave, hover lift, and pull-out inspection springs
    for (const tile of this.tiles) {
      if (tile.flipping) {
        if (tile.flipDelay > 0) {
          tile.flipDelay -= dt;
        } else {
          tile.flipTime += dt * 1.95;
          if (tile.flipTime >= 0.5 && tile.texSlot === 0) {
            tile.texSlot = 1;
          }
          if (tile.flipTime >= 1.0) {
            tile.flipTime = 1.0;
            tile.flipping = false;
          }
        }
      }

      const targetHover = tile.index === this.hoveredTileIndex && this.mode === 'wall' ? 1 : 0;
      tile.hover = lerp(tile.hover, targetHover, 1 - Math.exp(-dt * 12));

      const targetPull =
        tile.index === this.inspectedTileIndex && (this.mode === 'inspect' || (this.heroOnly && this.mode === 'kiln'))
          ? 1
          : 0;
      tile.pull = lerp(tile.pull, targetPull, 1 - Math.exp(-dt * 7.5));
    }
  }

  private getTexturesForSource(sourceId: string): { albedo: WebGLTexture; normal: WebGLTexture; isSingleTile: boolean } {
    if (sourceId === 'custom') {
      return { albedo: this.customAlbedoTex, normal: this.customNormalTex, isSingleTile: true };
    }
    const found = this.eraTextures.get(sourceId) ?? this.eraTextures.values().next().value!;
    return { albedo: found.albedo, normal: found.normal, isSingleTile: Boolean(found.singleTile) };
  }

  setHeroOnly(heroOnly: boolean) {
    this.heroOnly = heroOnly;
  }

  private render() {
    const { gl } = this;
    if (this.sizeDirty) this.resize();
    const { width, height } = this.canvas;
    if (this.spot) {
      // The whole picture is drawn larger or smaller, and moved, so the tile in it lands on its spot.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = (this.spot.size * dpr) / (height * HERO.size);
      const left = this.spot.x * dpr - (width * scale) / 2;
      const top = this.spot.y * dpr - height * scale * HERO.middle;
      gl.viewport(Math.round(left), Math.round(height - top - height * scale), Math.round(width * scale), Math.round(height * scale));
    } else {
      gl.viewport(0, 0, width, height);
    }
    if (this.transparentBg) {
      gl.clearColor(0, 0, 0, 0);
    } else {
      gl.clearColor(0.08, 0.1, 0.14, 1);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Compute camera eye & viewProj
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    const proj = mat4Perspective((42 * Math.PI) / 180, aspect, 0.1, 60);
    const eyeX = this.camTargetX + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
    const eyeY = this.camTargetY + Math.sin(this.camPitch) * this.camDist;
    const eyeZ = Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
    this.lastCamPos = [eyeX, eyeY, eyeZ];

    const view = mat4LookAt(this.lastCamPos, [this.camTargetX, this.camTargetY, 0], [0, 1, 0]);
    const viewProj = mat4Multiply(proj, view);

    // 1. Render Lisbon Atlantic Sky Backdrop (skipped when floating over the photorealistic street)
    if (!this.transparentBg) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.skyProg);
      gl.bindVertexArray(this.skyVao);
      gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyTop'), this.skyTop);
      gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSkyHorizon'), this.skyHorizon);
      gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunColor'), this.sunColor);
      gl.uniform3fv(gl.getUniformLocation(this.skyProg, 'uSunDir'), this.sunDir);
      gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uKilnHeat'), this.kilnHeat);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 2. Render Mortar Bed (skipped in floating single-tile heroOnly mode)
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.enable(gl.CULL_FACE);

    const wallDim = this.mode === 'inspect' ? 0.55 : 0.0;

    if (!this.heroOnly && this.mode !== 'cladding') {
      gl.useProgram(this.solidProg);
      gl.bindVertexArray(this.cubeVao);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.solidProg, 'uViewProj'), false, viewProj);
      gl.uniform3fv(gl.getUniformLocation(this.solidProg, 'uCameraPos'), this.lastCamPos);
      gl.uniform3fv(gl.getUniformLocation(this.solidProg, 'uSunDir'), this.sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.solidProg, 'uSunColor'), this.sunColor);
      gl.uniform1f(gl.getUniformLocation(this.solidProg, 'uSunIntensity'), this.sunIntensity);
      gl.uniform3fv(gl.getUniformLocation(this.solidProg, 'uAmbientColor'), this.ambientColor);
      gl.uniform1f(gl.getUniformLocation(this.solidProg, 'uDimFactor'), wallDim);
      gl.uniform1f(gl.getUniformLocation(this.solidProg, 'uKilnHeat'), this.kilnHeat);
      gl.uniform1f(gl.getUniformLocation(this.solidProg, 'uWindowGlow'), this.windowGlow);

      const uSolidModel = gl.getUniformLocation(this.solidProg, 'uModel');
      const uSolidColor = gl.getUniformLocation(this.solidProg, 'uColor');
      const uSolidRough = gl.getUniformLocation(this.solidProg, 'uRoughness');
      const uSolidGlass = gl.getUniformLocation(this.solidProg, 'uIsGlass');
      const uSolidLamp = gl.getUniformLocation(this.solidProg, 'uIsLamp');

      for (const box of this.archBoxes) {
        const m = mat4Compose(box.pos[0], box.pos[1], box.pos[2], 0, 0, box.scale[0], box.scale[1], box.scale[2]);
        const col = box.kind === 'stone' ? this.stoneColor : box.kind === 'shutter' ? this.shutterColor : box.color;
        gl.uniformMatrix4fv(uSolidModel, false, m);
        gl.uniform3fv(uSolidColor, col);
        gl.uniform1f(uSolidRough, box.roughness);
        gl.uniform1f(uSolidGlass, box.kind === 'glass' ? 1.0 : 0.0);
        gl.uniform1f(uSolidLamp, box.kind === 'lamp' ? 1.0 : 0.0);
        gl.drawElements(gl.TRIANGLES, this.cubeIndexCount, gl.UNSIGNED_SHORT, 0);
      }
    }

    // 3. Render 3D Beveled Glazed Ceramic Tiles
    gl.useProgram(this.tileProg);
    gl.bindVertexArray(this.tileVao);

    gl.uniformMatrix4fv(gl.getUniformLocation(this.tileProg, 'uViewProj'), false, viewProj);
    gl.uniform3fv(gl.getUniformLocation(this.tileProg, 'uCameraPos'), this.lastCamPos);
    gl.uniform3fv(gl.getUniformLocation(this.tileProg, 'uSunDir'), this.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.tileProg, 'uSunColor'), this.sunColor);
    gl.uniform1f(gl.getUniformLocation(this.tileProg, 'uSunIntensity'), this.sunIntensity);
    gl.uniform3fv(gl.getUniformLocation(this.tileProg, 'uAmbientColor'), this.ambientColor);
    gl.uniform4fv(gl.getUniformLocation(this.tileProg, 'uWindowBounds'), this.windowBounds);
    gl.uniform1f(gl.getUniformLocation(this.tileProg, 'uTime'), this.elapsedTime);
    gl.uniform1f(gl.getUniformLocation(this.tileProg, 'uLampGlow'), this.windowGlow);

    const uTileVitrified = gl.getUniformLocation(this.tileProg, 'uVitrified');
    const uTileKilnHeat = gl.getUniformLocation(this.tileProg, 'uKilnHeat');

    // Bind terracotta back on texture unit 2
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.backTex);
    gl.uniform1i(gl.getUniformLocation(this.tileProg, 'uBackTex'), 2);
    gl.uniform1i(gl.getUniformLocation(this.tileProg, 'uAlbedo'), 0);
    gl.uniform1i(gl.getUniformLocation(this.tileProg, 'uNormalMap'), 1);

    const uTileModel = gl.getUniformLocation(this.tileProg, 'uModel');
    const uQuadOffset = gl.getUniformLocation(this.tileProg, 'uQuadOffset');
    const uQuadScale = gl.getUniformLocation(this.tileProg, 'uQuadScale');
    const uRough = gl.getUniformLocation(this.tileProg, 'uRoughness');
    const uHighlight = gl.getUniformLocation(this.tileProg, 'uHighlight');
    const uGleam = gl.getUniformLocation(this.tileProg, 'uGleam');
    const uDim = gl.getUniformLocation(this.tileProg, 'uDimFactor');
    const uKilnTint = gl.getUniformLocation(this.tileProg, 'uKilnTint');

    const activeTex = this.getTexturesForSource(this.activeSourceId);
    const prevTex = this.getTexturesForSource(this.prevSourceId);

    // Compute hero tile target position (centered cleanly in upper-middle above the bottom M3 morphing dock)
    const inspectX = this.heroOnly ? 0.0 : -0.62;
    const inspectY = this.heroOnly ? 0.44 : 0.04;
    const inspectZ = 2.95;

    let boundSlot = -1;

    for (const tile of this.tiles) {
      const isHeroTile =
        tile.index === this.inspectedTileIndex &&
        (this.mode === 'inspect' || (this.heroOnly && this.mode === 'kiln'));
      if (this.heroOnly && !isHeroTile) continue;

      const useActive = tile.texSlot === 1;
      const slotKey = useActive ? 1 : 0;
      const tex = useActive ? activeTex : prevTex;
      if (boundSlot !== slotKey) {
        boundSlot = slotKey;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex.albedo);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, tex.normal);
        gl.uniform1f(uRough, useActive ? this.activeRoughness : this.prevRoughness);
      }

      // Compute 3D transform: home wall slot + flip wave + hover lift + pull-out inspection
      const flipEase = smoothstep(0, 1, tile.flipTime);
      const flipArc = Math.sin(flipEase * Math.PI);
      // Spin 0 -> PI/2 -> swap texture -> -PI/2 -> 0 so front face always faces forward after swap
      const flipAngleY = tile.flipping
        ? flipEase < 0.5
          ? flipEase * Math.PI
          : (flipEase - 1) * Math.PI
        : 0;

      // Living breathing ripple across the wall while Gemini synthesizes a new tile
      const diagNorm = (tile.col / this.cols + tile.row / this.rows) * 0.5;
      const craftWave =
        this.mode === 'crafting'
          ? Math.sin(this.elapsedTime * 3.1 - diagNorm * 7.0) * 0.5 + 0.5
          : 0;

      // Per-tile localized 1020C kiln vitrification wave sweeping diagonally across the facade
      let tileKilnHeat = 0;
      let tileVitrified = this.vitrified;
      if (this.kilnWaveProgress >= 0) {
        const distFromFront = this.kilnWaveProgress - diagNorm;
        tileKilnHeat = Math.exp(-Math.pow((distFromFront - 0.1) * 5.2, 2)) * 1.1;
        tileVitrified = smoothstep(0.02, 0.24, distFromFront);
      }

      // Act 3 Cladding: the fired tile lands in the middle, and the rest are laid outward from it.
      let cladProgress = 1;
      let landing = -1;
      let gleam = 0;
      if (this.mode === 'cladding' && this.claddingTimer >= 0) {
        if (tile.index === this.cladSeed) {
          landing = smoothstep(0, CLAD_LANDS, this.claddingTimer);
        } else {
          const seed = this.tiles[this.cladSeed]!;
          // 0 in the middle, 1 at the corners of the frame, with a little unevenness so it reads as hands at work.
          const d =
            Math.hypot((tile.x - seed.x) / this.cladSeen.w, (tile.y - seed.y) / this.cladSeen.h) / Math.SQRT2 +
            (tile.kilnTint + 3) * 0.006;
          cladProgress = smoothstep(0, CLAD_SETS, this.claddingTimer - this.cladReaches(d));
          if (cladProgress <= 0.001) continue;
        }
        // Sealing: a gleam of glaze crosses the laid front, corner to corner, again and again, pressing each tile home.
        const sealing = this.claddingTimer - this.cladLaidAt;
        if (sealing > 0) {
          const across =
            ((tile.x / this.cladSeen.w) - (tile.y / this.cladSeen.h)) * 0.25 + 0.5;
          const pass = ((sealing % CLAD_SEALS) / CLAD_SEALS) * 1.6 - 0.3;
          gleam = Math.exp(-(((across - pass) * 5.5) ** 2)) * smoothstep(0, 0.8, sealing);
        }
      }

      const baseX = tile.x;
      const baseY = tile.y - (1 - cladProgress) * 0.45;
      const baseZ = tile.jitterZ - gleam * 0.035 + flipArc * 0.42 + tile.hover * 0.14 + craftWave * 0.13 + tileKilnHeat * 0.1 + (1 - cladProgress) * 2.1;

      const p = tile.pull;
      const ent = this.heroOnly && isHeroTile ? smoothstep(0, 1, this.inspectEntrance) : 1;
      let tx = this.heroOnly && isHeroTile ? lerp(0.0, inspectX, ent) : lerp(baseX, inspectX, p);
      let ty = this.heroOnly && isHeroTile ? lerp(0.12, inspectY, ent) : lerp(baseY, inspectY, p);
      let tz = this.heroOnly && isHeroTile ? lerp(1.1, inspectZ, ent) : lerp(baseZ, inspectZ, p);
      const from = this.cladFrom;
      if (landing >= 0) {
        // An arc rather than a straight line: forward a little, then in.
        tx = lerp(from.x, baseX, landing);
        ty = lerp(from.y, baseY, landing);
        tz = lerp(from.z, baseZ, landing) + Math.sin(landing * Math.PI) * 0.35;
      }

      // Gentle physical arrival sway on inspected tile — communicates 3D turnability without text
      const arrivalSway =
        this.mode === 'inspect' && this.inspectSwayTime > 0 && this.inspectSwayTime < 2.2
          ? Math.sin(this.inspectSwayTime * 3.8) * Math.exp(-this.inspectSwayTime * 1.9) * 0.22
          : 0;

      const rx = lerp(tile.jitterRotX - tile.hover * 0.04 + (craftWave - 0.5) * 0.09 + (1 - cladProgress) * 0.45, this.inspectRotX, p);
      const ry = lerp(tile.jitterRotY + flipAngleY + tile.hover * 0.05 + (craftWave - 0.5) * 0.12 + (1 - cladProgress) * 0.35, this.inspectRotY + arrivalSway, p);
      let sc = this.heroOnly && isHeroTile ? lerp(0.52, 1.24, ent) : lerp(cladProgress < 1 ? lerp(0.65, 1.0, cladProgress) : 1.0, 1.32, p);
      const model =
        landing >= 0
          ? mat4Compose(tx, ty, tz, lerp(from.rx, tile.jitterRotX, landing), lerp(from.ry, tile.jitterRotY, landing), (sc = lerp(from.s, 1, landing)), sc, sc)
          : mat4Compose(tx, ty, tz, rx, ry, sc, sc, sc);
      gl.uniformMatrix4fv(uTileModel, false, model);
      gl.uniform1f(uKilnTint, tile.kilnTint);
      gl.uniform1f(uTileVitrified, tileVitrified);
      gl.uniform1f(uTileKilnHeat, tileKilnHeat);

      if (tex.isSingleTile) {
        gl.uniform2f(uQuadOffset, 0, 0);
        gl.uniform1f(uQuadScale, 1.0);
      } else {
        gl.uniform2f(uQuadOffset, tile.quadCol * 0.5, tile.quadRow * 0.5);
        gl.uniform1f(uQuadScale, 0.5);
      }

      const lit = isHeroTile ? 1 : landing >= 0 ? 1 - landing : 0;
      gl.uniform1f(uHighlight, tile.hover * 0.9 + lit * 0.25);
      gl.uniform1f(uGleam, gleam);
      gl.uniform1f(uDim, lerp(wallDim, 0, lit));

      gl.drawElements(gl.TRIANGLES, this.tileIndexCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.bindVertexArray(null);
  }
}
