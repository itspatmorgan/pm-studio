export type TileSurfaceType =
  | 'flat-maiolica'
  | 'pressed-relief'
  | 'stencil-crisp'
  | 'raised-aresta'
  | 'satin-modernist';

export interface PigmentSwatch {
  name: string;
  mineral: string;
  hex: string;
}

export interface FacadeCrack {
  id: string;
  /** Normalized 0..1 polyline points over the tile wall */
  points: Array<[number, number]>;
  label: string;
}

export interface FacadePasteUp {
  id: string;
  title: string;
  subtitle: string;
  kind: 'fado-poster' | 'sardine-stencil' | 'tram-sticker' | 'botanical-wheatpaste';
  /** Normalized 0..1 box over the tile wall */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  accent: string;
  paper: string;
  ink: string;
}

export interface FacadeSpec {
  id: string;
  name: string;
  shortName: string;
  street: string;
  neighborhood: string;
  year: string;
  workshop: string;
  era: string;
  technique: string;
  moduleLabel: string;
  surfaceType: TileSurfaceType;
  cols: number;
  rows: number;
  historicalNote: string;
  conservationNote: string;
  palette: PigmentSwatch[];
  accentColor: string;
  limestoneColor: string;
  shutterColor: string;
  groutColor: string;
  /** Seed for deterministic weathering & tile variation */
  seed: number;
  missingTile: { col: number; row: number };
  cracks: FacadeCrack[];
  pasteUps: FacadePasteUp[];
  drawTile: (
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    size: number,
    lightAngleRad: number,
  ) => void;
}

/** Tiny deterministic hash 0..1 */
export function hash2d(x: number, y: number, seed = 1): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Subtle tin-glaze bevel, kiln micro-variation, and directional sheen shared across tiles */
function drawCeramicGlazeBase(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  baseColor: string,
  lightAngleRad: number,
  seed: number,
  reliefDepth = 0.08,
) {
  const v = hash2d(col, row, seed);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle kiln warmth variation per hand-fired tile
  ctx.fillStyle = v > 0.5 ? `rgba(196, 165, 118, ${(v - 0.5) * 0.08})` : `rgba(28, 62, 130, ${(0.5 - v) * 0.04})`;
  ctx.fillRect(0, 0, size, size);

  // Directional Atlantic light gradient across glazed tile face
  const lx = Math.cos(lightAngleRad);
  const ly = Math.sin(lightAngleRad);
  const grad = ctx.createLinearGradient(
    size * (0.5 - lx * 0.55),
    size * (0.5 - ly * 0.55),
    size * (0.5 + lx * 0.55),
    size * (0.5 + ly * 0.55),
  );
  grad.addColorStop(0, `rgba(255, 255, 255, ${0.22 + reliefDepth * 0.45})`);
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, `rgba(18, 22, 34, ${0.08 + reliefDepth * 0.35})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Hand-cut tile edge bevel
  const b = Math.max(1.2, size * 0.028);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = b;
  ctx.beginPath();
  ctx.moveTo(b * 0.5, size - b * 0.5);
  ctx.lineTo(b * 0.5, b * 0.5);
  ctx.lineTo(size - b * 0.5, b * 0.5);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(30, 32, 42, 0.18)';
  ctx.beginPath();
  ctx.moveTo(size - b * 0.5, b * 0.5);
  ctx.lineTo(size - b * 0.5, size - b * 0.5);
  ctx.lineTo(b * 0.5, size - b * 0.5);
  ctx.stroke();
}

/** Subtle ceramic craquelure (fine vintage glaze lines) */
function drawSubtleGlazeFinish(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
  seed: number,
) {
  const lx = Math.cos(lightAngleRad);
  const ly = Math.sin(lightAngleRad);
  // Diagonal glossy specular reflection band
  const spec = ctx.createLinearGradient(
    size * (0.2 - lx * 0.3),
    size * (0.1 - ly * 0.3),
    size * (0.8 + lx * 0.3),
    size * (0.9 + ly * 0.3),
  );
  spec.addColorStop(0, 'rgba(255,255,255,0)');
  spec.addColorStop(0.42, 'rgba(255,255,255,0.16)');
  spec.addColorStop(0.52, 'rgba(255,255,255,0.03)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fillRect(0, 0, size, size);

  // Tiny kiln glaze pinhole flecks
  const h = hash2d(col + 13, row + 7, seed);
  if (h > 0.62) {
    ctx.fillStyle = 'rgba(40, 38, 34, 0.12)';
    ctx.beginPath();
    ctx.arc(size * (0.2 + (h * 7) % 0.6), size * (0.2 + (h * 13) % 0.6), Math.max(0.7, size * 0.011), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 1. Pombaline Star (Padrão Pombalino, c. 1775, Real Fábrica do Rato)
 * Rotating 2×2 module creating intersecting stars, ochre corner medallions, and cobalt lattice.
 */
function drawPombalineTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
) {
  drawCeramicGlazeBase(ctx, col, row, size, '#F7F4EC', lightAngleRad, 11, 0.08);

  // Rotate each quadrant in a 2×2 carpet module so 4 tiles form a large Lisbon medallion
  const qx = ((col % 2) + 2) % 2;
  const qy = ((row % 2) + 2) % 2;
  const rot = qx === 0 && qy === 0 ? 0 : qx === 1 && qy === 0 ? Math.PI / 2 : qx === 1 && qy === 1 ? Math.PI : (3 * Math.PI) / 2;

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(rot);
  ctx.translate(-size / 2, -size / 2);

  const cobalt = '#1B468F';
  const cobaltSoft = '#4977BF';
  const ochre = '#D89B2B';
  const manganese = '#5C3B59';

  // Quarter-arc ribbon connecting across 2×2 center (bottom-right corner is module center)
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = size * 0.065;
  ctx.beginPath();
  ctx.arc(size, size, size * 0.68, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  // Soft cobalt inner wash band
  ctx.strokeStyle = cobaltSoft;
  ctx.lineWidth = size * 0.025;
  ctx.beginPath();
  ctx.arc(size, size, size * 0.56, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  // Radial ochre petal fan at the module center (bottom-right)
  ctx.fillStyle = ochre;
  for (let i = 0; i < 4; i++) {
    const a = Math.PI + (i + 0.5) * (Math.PI / 8);
    ctx.save();
    ctx.translate(size, size);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(size * 0.14, 0);
    ctx.quadraticCurveTo(size * 0.34, -size * 0.075, size * 0.45, 0);
    ctx.quadraticCurveTo(size * 0.34, size * 0.075, size * 0.14, 0);
    ctx.fill();
    ctx.restore();
  }

  // Cobalt center ring dot
  ctx.fillStyle = cobalt;
  ctx.beginPath();
  ctx.arc(size, size, size * 0.16, Math.PI, Math.PI * 1.5);
  ctx.lineTo(size, size);
  ctx.closePath();
  ctx.fill();

  // Corner star diamond at top-left (forms 4-tile star with neighbors)
  ctx.fillStyle = cobalt;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.38, 0);
  ctx.quadraticCurveTo(size * 0.22, size * 0.22, 0, size * 0.38);
  ctx.closePath();
  ctx.fill();

  // Inner cream cutout in the corner star
  ctx.fillStyle = '#F7F4EC';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.19, 0);
  ctx.quadraticCurveTo(size * 0.11, size * 0.11, 0, size * 0.19);
  ctx.closePath();
  ctx.fill();

  // Diagonal Pombaline lattice bar with manganese dot
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = size * 0.032;
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.28);
  ctx.lineTo(size * 0.52, size * 0.52);
  ctx.stroke();

  // Leaf accents flanking diagonal
  ctx.fillStyle = cobaltSoft;
  const drawLeaf = (x: number, y: number, ang: number, len: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
    ctx.fill();
    ctx.restore();
  };
  drawLeaf(size * 0.44, size * 0.16, 0.35, size * 0.22);
  drawLeaf(size * 0.16, size * 0.44, Math.PI / 2 - 0.35, size * 0.22);

  // Manganese plum beads along outer edges
  ctx.fillStyle = manganese;
  ctx.beginPath();
  ctx.arc(size * 0.72, size * 0.14, size * 0.042, 0, Math.PI * 2);
  ctx.arc(size * 0.14, size * 0.72, size * 0.042, 0, Math.PI * 2);
  ctx.arc(size * 0.36, size * 0.36, size * 0.035, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawSubtleGlazeFinish(ctx, col, row, size, lightAngleRad, 11);
}

/**
 * 2. Ponta de Diamante (c. 1630 / 19th-c. Facade Relief, Alfama)
 * Sculptural 3D beveled ceramic diamond facets in luminous emerald copper-green glaze.
 */
function drawPontaDeDiamanteTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
) {
  drawCeramicGlazeBase(ctx, col, row, size, '#165F54', lightAngleRad, 23, 0.24);

  const cx = size / 2;
  const cy = size / 2;
  const lx = Math.cos(lightAngleRad);
  const ly = Math.sin(lightAngleRad);

  // Four triangular pyramidal facets whose brightness responds to directional Atlantic sunlight
  const facets: Array<{ pts: Array<[number, number]>; nx: number; ny: number }> = [
    { pts: [[0, 0], [size, 0], [cx, cy]], nx: 0, ny: -1 }, // top
    { pts: [[size, 0], [size, size], [cx, cy]], nx: 1, ny: 0 }, // right
    { pts: [[size, size], [0, size], [cx, cy]], nx: 0, ny: 1 }, // bottom
    { pts: [[0, size], [0, 0], [cx, cy]], nx: -1, ny: 0 }, // left
  ];

  // Slight kiln color drift per tile
  const drift = (hash2d(col, row, 23) - 0.5) * 10;

  for (const f of facets) {
    const dot = f.nx * lx + f.ny * ly; // -1..1
    // Copper-emerald glaze shifts from deep bottle-pine in shadow to luminous sea-jade in sunlight
    const r = Math.max(8, Math.min(240, Math.round(24 + (dot + 1) * 28 + drift * 0.4)));
    const g = Math.max(40, Math.min(245, Math.round(88 + (dot + 1) * 52 + drift)));
    const b = Math.max(38, Math.min(240, Math.round(78 + (dot + 1) * 44 + drift * 0.6)));
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.moveTo(f.pts[0][0], f.pts[0][1]);
    ctx.lineTo(f.pts[1][0], f.pts[1][1]);
    ctx.lineTo(f.pts[2][0], f.pts[2][1]);
    ctx.closePath();
    ctx.fill();
  }

  // Inner raised cushion plateau (almofadado) with cream glazed ridge
  const pad = size * 0.24;
  ctx.fillStyle = '#1E7C6D';
  ctx.beginPath();
  ctx.moveTo(cx, pad);
  ctx.lineTo(size - pad, cy);
  ctx.lineTo(cx, size - pad);
  ctx.lineTo(pad, cy);
  ctx.closePath();
  ctx.fill();

  // Faceted inner highlight on plateau
  const pGrad = ctx.createLinearGradient(
    cx - lx * size * 0.3,
    cy - ly * size * 0.3,
    cx + lx * size * 0.3,
    cy + ly * size * 0.3,
  );
  pGrad.addColorStop(0, 'rgba(232, 246, 236, 0.52)');
  pGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.06)');
  pGrad.addColorStop(1, 'rgba(6, 36, 32, 0.44)');
  ctx.fillStyle = pGrad;
  ctx.fill();

  // Fine glazed ridge lines catching the light
  ctx.strokeStyle = 'rgba(220, 248, 236, 0.42)';
  ctx.lineWidth = Math.max(1, size * 0.02);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(cx, cy);
  ctx.moveTo(size, 0);
  ctx.lineTo(cx, cy);
  ctx.moveTo(0, size);
  ctx.lineTo(cx, cy);
  ctx.moveTo(size, size);
  ctx.lineTo(cx, cy);
  ctx.stroke();

  // Tiny center glaze pool jewel
  ctx.fillStyle = '#E8DFC8';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.055, 0, Math.PI * 2);
  ctx.fill();

  drawSubtleGlazeFinish(ctx, col, row, size, lightAngleRad, 23);
}

/**
 * 3. Estampilha Camélia (c. 1875, Lapa · Fábrica Constância)
 * 19th-century oiled-paper stencil facade tile in deep Lisbon cobalt over ivory tin glaze.
 */
function drawEstampilhaCameliaTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
) {
  drawCeramicGlazeBase(ctx, col, row, size, '#F8F6F0', lightAngleRad, 37, 0.07);

  const cobalt = '#1B438A';
  const cerulean = '#5B87C7';
  const cx = size / 2;
  const cy = size / 2;

  // Classic 19th-c. Lisbon stencil border arcs on all 4 corners (creating scalloped rings across 4 tiles)
  const corners: Array<[number, number, number, number]> = [
    [0, 0, 0, Math.PI / 2],
    [size, 0, Math.PI / 2, Math.PI],
    [size, size, Math.PI, Math.PI * 1.5],
    [0, size, Math.PI * 1.5, Math.PI * 2],
  ];

  for (const [x, y, a0, a1] of corners) {
    // Cerulean outer halo
    ctx.strokeStyle = cerulean;
    ctx.lineWidth = size * 0.036;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.34, a0, a1);
    ctx.stroke();

    // Cobalt solid quarter-rosette
    ctx.fillStyle = cobalt;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, size * 0.22, a0, a1);
    ctx.closePath();
    ctx.fill();

    // Ivory stencil bridge dot (authentic oiled-paper estampilha break!)
    ctx.fillStyle = '#F8F6F0';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.085, a0, a1);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }

  // Central 8-petal Lisbon Camélia rosette (stenciled with crisp bridges between petals)
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const isCardinal = i % 2 === 0;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = isCardinal ? cobalt : cerulean;
    const len = isCardinal ? size * 0.34 : size * 0.25;
    const wid = isCardinal ? size * 0.095 : size * 0.072;
    ctx.beginPath();
    ctx.moveTo(size * 0.08, 0);
    ctx.quadraticCurveTo(len * 0.55, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.55, wid, size * 0.08, 0);
    ctx.fill();
    ctx.restore();
  }

  // Center cobalt ring & cream core
  ctx.fillStyle = cobalt;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.075, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F8F6F0';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.03, 0, Math.PI * 2);
  ctx.fill();

  // Edge midpoint foliate diamonds
  ctx.fillStyle = cobalt;
  const mids: Array<[number, number]> = [
    [cx, size * 0.055],
    [size * 0.945, cy],
    [cx, size * 0.945],
    [size * 0.055, cy],
  ];
  for (const [mx, my] of mids) {
    ctx.beginPath();
    ctx.arc(mx, my, size * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSubtleGlazeFinish(ctx, col, row, size, lightAngleRad, 37);
}

/**
 * 4. Viúva Lamego Polychrome (c. 1895, Largo do Intendente · Aresta & Polychrome Relief)
 * Rich terracotta, antimony ochre, cobalt, and copper-teal botanical geometry with raised clay lines.
 */
function drawViuvaLamegoTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
) {
  drawCeramicGlazeBase(ctx, col, row, size, '#F5ECD9', lightAngleRad, 53, 0.16);

  const cx = size / 2;
  const cy = size / 2;
  const ochre = '#D99422';
  const cobalt = '#1E448A';
  const teal = '#1B7468';
  const terracotta = '#C45335';
  const ridge = '#EFE4CC';

  // Diagonal framed diamond field (like aresta channels)
  ctx.fillStyle = ochre;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.06);
  ctx.lineTo(size * 0.94, cy);
  ctx.lineTo(cx, size * 0.94);
  ctx.lineTo(size * 0.06, cy);
  ctx.closePath();
  ctx.fill();

  // Raised clay ridge around diamond
  ctx.strokeStyle = ridge;
  ctx.lineWidth = Math.max(1.5, size * 0.035);
  ctx.stroke();

  // Four corner teal botanical wedges
  ctx.fillStyle = teal;
  const cPts: Array<[number, number, number, number, number, number]> = [
    [0, 0, size * 0.36, 0, 0, size * 0.36],
    [size, 0, size * 0.64, 0, size, size * 0.36],
    [size, size, size * 0.64, size, size, size * 0.64],
    [0, size, size * 0.36, size, 0, size * 0.64],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of cPts) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ridge;
    ctx.lineWidth = Math.max(1, size * 0.025);
    ctx.stroke();
  }

  // Inner cobalt star
  ctx.fillStyle = cobalt;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size * 0.33 : size * 0.16;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ridge;
  ctx.lineWidth = Math.max(1.2, size * 0.026);
  ctx.stroke();

  // Terracotta center bloom
  ctx.fillStyle = terracotta;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.125, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ridge;
  ctx.lineWidth = Math.max(1, size * 0.022);
  ctx.stroke();

  // Warm gold center dot
  ctx.fillStyle = '#F7E7C0';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.045, 0, Math.PI * 2);
  ctx.fill();

  drawSubtleGlazeFinish(ctx, col, row, size, lightAngleRad, 53);
}

/**
 * 5. Maria Keil Modernist (c. 1958, Avenida Infante Santo / Metropolitano de Lisboa)
 * Iconic mid-century Portuguese abstract geometric composition in rhythmic 2×2 tiles.
 */
function drawMariaKeilTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  lightAngleRad: number,
) {
  drawCeramicGlazeBase(ctx, col, row, size, '#F3EFE6', lightAngleRad, 71, 0.06);

  const cerulean = '#1F69A8';
  const slate = '#1C344C';
  const seaGlass = '#79AFBF';

  const variant = (((col % 2) + 2) % 2) + (((row % 2) + 2) % 2) * 2;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  const angles = [0, Math.PI / 2, (3 * Math.PI) / 2, Math.PI];
  ctx.rotate(angles[variant]);
  ctx.translate(-size / 2, -size / 2);

  // Diagonal split triangle
  ctx.fillStyle = slate;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();

  // Bold cerulean intersecting quarter-disc
  ctx.fillStyle = cerulean;
  ctx.beginPath();
  ctx.moveTo(size, size);
  ctx.arc(size, size, size * 0.82, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();

  // Sea-glass concentric arc ribbon
  ctx.fillStyle = seaGlass;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, size * 0.44, 0, Math.PI / 2);
  ctx.closePath();
  ctx.fill();

  // Crisp ivory geometric cutout bar
  ctx.strokeStyle = '#F3EFE6';
  ctx.lineWidth = size * 0.065;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.86);
  ctx.lineTo(size * 0.86, size * 0.14);
  ctx.stroke();

  ctx.restore();
  drawSubtleGlazeFinish(ctx, col, row, size, lightAngleRad, 71);
}

export const LISBON_FACADES: FacadeSpec[] = [
  {
    id: 'pombaline-bica',
    name: 'Pombaline Star',
    shortName: 'Pombaline',
    street: 'Rua da Bica de Duarte Belo, 42',
    neighborhood: 'Bica · Lisboa',
    year: 'c. 1775',
    workshop: 'Real Fábrica de Louça ao Rato',
    era: '18th c. · Pombaline Reconstruction',
    technique: 'Majólica · 2×2 Rotating Padrão',
    moduleLabel: '2×2 carpet module',
    surfaceType: 'flat-maiolica',
    cols: 6,
    rows: 7,
    historicalNote:
      'After the 1755 Lisbon earthquake, the Marquis of Pombal standardized modular pattern tiles at the Royal Factory of Rato so entire streets could be rebuilt rapidly with graphic rhythm and restraint.',
    conservationNote:
      'Diesel soot settles evenly across flat tin glaze while Atlantic salt blooms along the lime mortar joints. Dry-brush first, then lift stubborn mineral film with a damp sponge.',
    palette: [
      { name: 'Lisbon Cobalt', mineral: 'Cobalt oxide', hex: '#1B468F' },
      { name: 'Tin White', mineral: 'Stannic oxide glaze', hex: '#F7F4EC' },
      { name: 'Rato Ochre', mineral: 'Antimony yellow', hex: '#D89B2B' },
      { name: 'Manganese Plum', mineral: 'Manganese oxide', hex: '#5C3B59' },
    ],
    accentColor: '#1B468F',
    limestoneColor: '#DFD6C5',
    shutterColor: '#2B5B4A',
    groutColor: '#BFB5A4',
    seed: 11,
    missingTile: { col: 4, row: 5 },
    cracks: [
      {
        id: 'crack-1',
        label: 'Upper-left settling crack',
        points: [
          [0.14, 0.22],
          [0.21, 0.28],
          [0.29, 0.26],
          [0.36, 0.33],
        ],
      },
      {
        id: 'crack-2',
        label: 'Center thermal crazing',
        points: [
          [0.52, 0.44],
          [0.58, 0.51],
          [0.54, 0.59],
          [0.61, 0.64],
        ],
      },
      {
        id: 'crack-3',
        label: 'Lower masonry fracture',
        points: [
          [0.18, 0.76],
          [0.26, 0.79],
          [0.33, 0.85],
        ],
      },
    ],
    pasteUps: [
      {
        id: 'paste-fado',
        title: 'Noite de Fado',
        subtitle: 'Alfama · Sexta 21h',
        kind: 'fado-poster',
        x: 0.1,
        y: 0.42,
        w: 0.34,
        h: 0.22,
        rotation: -4.5,
        accent: '#C9442E',
        paper: '#F4EBD6',
        ink: '#221E1B',
      },
      {
        id: 'paste-sardine',
        title: 'Sardinha stencil',
        subtitle: 'Festas de Lisboa',
        kind: 'sardine-stencil',
        x: 0.58,
        y: 0.16,
        w: 0.3,
        h: 0.18,
        rotation: 5.2,
        accent: '#184A8C',
        paper: '#EDE4D1',
        ink: '#1E2A38',
      },
    ],
    drawTile: drawPombalineTile,
  },
  {
    id: 'ponta-de-diamante-alfama',
    name: 'Ponta de Diamante',
    shortName: 'Diamante',
    street: 'Calçada de Santo André, 18',
    neighborhood: 'Alfama · Lisboa',
    year: 'c. 1635 / 1860 revival',
    workshop: 'Oficinas de Lisboa',
    era: '17th c. Origin · 19th c. Facade Revival',
    technique: 'Meio-Relevo · Molded Diamond Facets',
    moduleLabel: '1×1 sculptural relief',
    surfaceType: 'pressed-relief',
    cols: 6,
    rows: 7,
    historicalNote:
      'Diamond-point tiles translate Renaissance stone ashlar into molded glazed clay. On steep Alfama alleys, every bevel catches shifting Atlantic sunlight throughout the afternoon.',
    conservationNote:
      'Raised facets shed rain while damp moss collects in the deep triangular valleys between bevels. Work the damp sponge diagonally along the ridges.',
    palette: [
      { name: 'Copper Emerald', mineral: 'Copper oxide glaze', hex: '#1E7C6D' },
      { name: 'Deep Pine Shadow', mineral: 'Layered copper glaze', hex: '#0F453D' },
      { name: 'Atlantic Jade', mineral: 'Sunlit relief facet', hex: '#4AA595' },
      { name: 'Limestone Cream', mineral: 'Tin jewel bead', hex: '#E8DFC8' },
    ],
    accentColor: '#166357',
    limestoneColor: '#E2D8C7',
    shutterColor: '#8B3A2B',
    groutColor: '#A9B0A4',
    seed: 23,
    missingTile: { col: 2, row: 4 },
    cracks: [
      {
        id: 'crack-d1',
        label: 'Ridge shear line',
        points: [
          [0.6, 0.24],
          [0.68, 0.3],
          [0.78, 0.28],
        ],
      },
      {
        id: 'crack-d2',
        label: 'Diagonal relief crack',
        points: [
          [0.16, 0.56],
          [0.24, 0.63],
          [0.31, 0.7],
        ],
      },
    ],
    pasteUps: [
      {
        id: 'paste-tram',
        title: 'Eléctrico 28E',
        subtitle: 'Paper wheatpaste',
        kind: 'tram-sticker',
        x: 0.54,
        y: 0.56,
        w: 0.34,
        h: 0.2,
        rotation: -3.2,
        accent: '#D8961E',
        paper: '#F6EED9',
        ink: '#1F2326',
      },
      {
        id: 'paste-botanical',
        title: 'Figueira woodcut',
        subtitle: 'Street linocut',
        kind: 'botanical-wheatpaste',
        x: 0.12,
        y: 0.18,
        w: 0.28,
        h: 0.2,
        rotation: 4.1,
        accent: '#2B6E5C',
        paper: '#EFE8D8',
        ink: '#202622',
      },
    ],
    drawTile: drawPontaDeDiamanteTile,
  },
  {
    id: 'estampilha-camelia-lapa',
    name: 'Estampilha Camélia',
    shortName: 'Camélia',
    street: 'Rua das Janelas Verdes, 74',
    neighborhood: 'Lapa · Lisboa',
    year: 'c. 1875',
    workshop: 'Fábrica de Cerâmica Constância',
    era: '19th c. · Romantic Facade Boom',
    technique: 'Estampilha · Oiled-Paper Stencil',
    moduleLabel: '1×1 with 4-corner ring',
    surfaceType: 'stencil-crisp',
    cols: 6,
    rows: 7,
    historicalNote:
      'In the nineteenth century, Lisbon factories cut oiled-paper stencils (estampilhas) to clad whole residential streets cleanly and affordably — leaving crisp, unmistakable petal edges.',
    conservationNote:
      'Thick cobalt oxide stands up well to scrubbing, while the bright ivory tin ground yellows from urban exhaust until wiped clean.',
    palette: [
      { name: 'Constância Cobalt', mineral: 'Stencil cobalt oxide', hex: '#1B438A' },
      { name: 'Cerulean Wash', mineral: 'Diluted cobalt glaze', hex: '#5B87C7' },
      { name: 'Ivory Faience', mineral: 'Opaque tin glaze', hex: '#F8F6F0' },
      { name: 'Tagus Mortar', mineral: 'Lime & river sand', hex: '#C6BEB0' },
    ],
    accentColor: '#1B438A',
    limestoneColor: '#E5DDD0',
    shutterColor: '#365878',
    groutColor: '#C4BCB0',
    seed: 37,
    missingTile: { col: 3, row: 2 },
    cracks: [
      {
        id: 'crack-c1',
        label: 'Window sill stress crack',
        points: [
          [0.14, 0.34],
          [0.24, 0.37],
          [0.34, 0.42],
        ],
      },
      {
        id: 'crack-c2',
        label: 'Mortar joint hairline',
        points: [
          [0.62, 0.66],
          [0.7, 0.72],
          [0.81, 0.75],
        ],
      },
    ],
    pasteUps: [
      {
        id: 'paste-fado-2',
        title: 'Guitarra Portuguesa',
        subtitle: 'Concert poster · 1998',
        kind: 'fado-poster',
        x: 0.14,
        y: 0.56,
        w: 0.34,
        h: 0.22,
        rotation: 3.6,
        accent: '#1B438A',
        paper: '#F5EFE2',
        ink: '#1C222D',
      },
      {
        id: 'paste-sardine-2',
        title: 'Santo António',
        subtitle: 'June street stencil',
        kind: 'sardine-stencil',
        x: 0.56,
        y: 0.3,
        w: 0.32,
        h: 0.18,
        rotation: -5.4,
        accent: '#C94832',
        paper: '#F2E7D3',
        ink: '#24211E',
      },
    ],
    drawTile: drawEstampilhaCameliaTile,
  },
  {
    id: 'viuva-lamego-intendente',
    name: 'Viúva Lamego Polychrome',
    shortName: 'Viúva Lamego',
    street: 'Largo do Intendente, 25',
    neighborhood: 'Intendente · Lisboa',
    year: 'c. 1895',
    workshop: 'Fábrica Viúva Lamego',
    era: 'Late 19th c. · Neo-Moresque Revival',
    technique: 'Aresta · Raised Clay Ridges & Polychrome',
    moduleLabel: '1×1 polychrome star',
    surfaceType: 'raised-aresta',
    cols: 6,
    rows: 7,
    historicalNote:
      'Founded in 1849 in Lisbon, Viúva Lamego revived vibrant polychrome glazes and sculpted relief channels — turning its own Intendente factory facade into a living ceramic catalog.',
    conservationNote:
      'Unglazed clay ridges (arestas) hold fine dust and biological patina; gentle circular brush strokes restore crisp contrast between ochre, teal, and terracotta glazes.',
    palette: [
      { name: 'Intendente Ochre', mineral: 'Antimony & iron yellow', hex: '#D99422' },
      { name: 'Lamego Cobalt', mineral: 'Deep cobalt oxide', hex: '#1E448A' },
      { name: 'Copper Teal', mineral: 'Copper green glaze', hex: '#1B7468' },
      { name: 'Lisbon Terracotta', mineral: 'Iron oxide red', hex: '#C45335' },
    ],
    accentColor: '#C45335',
    limestoneColor: '#E4D5BE',
    shutterColor: '#1E448A',
    groutColor: '#C6B79E',
    seed: 53,
    missingTile: { col: 1, row: 5 },
    cracks: [
      {
        id: 'crack-v1',
        label: 'Archway vibration fracture',
        points: [
          [0.44, 0.2],
          [0.52, 0.27],
          [0.6, 0.34],
        ],
      },
      {
        id: 'crack-v2',
        label: 'Lower dado split',
        points: [
          [0.54, 0.72],
          [0.63, 0.77],
          [0.74, 0.74],
        ],
      },
    ],
    pasteUps: [
      {
        id: 'paste-botanical-2',
        title: 'Feira da Ladra',
        subtitle: 'Sábados · Campo de Santa Clara',
        kind: 'botanical-wheatpaste',
        x: 0.52,
        y: 0.42,
        w: 0.35,
        h: 0.22,
        rotation: 2.8,
        accent: '#C45335',
        paper: '#F6ECD8',
        ink: '#241D18',
      },
    ],
    drawTile: drawViuvaLamegoTile,
  },
  {
    id: 'maria-keil-modernist',
    name: 'Infante Santo Geometric',
    shortName: 'Modernist',
    street: 'Avenida Infante Santo, 56',
    neighborhood: 'Estrela · Lisboa',
    year: 'c. 1958',
    workshop: 'Fábrica Viúva Lamego · Modernist Movement',
    era: 'Mid-20th c. · Lisbon Modernism',
    technique: 'Satin Glaze · 2×2 Abstract Module',
    moduleLabel: '2×2 geometric rhythm',
    surfaceType: 'satin-modernist',
    cols: 6,
    rows: 7,
    historicalNote:
      'In the late 1950s, Maria Keil and Lisbon modernist artists reinvented the azulejo for public architecture — from Avenida Infante Santo to the Lisbon Metro — returning it to bold, rhythmic abstraction.',
    conservationNote:
      'Smooth mid-century satin glazes clean briskly once road film is cut; watch for crisp diagonal alignment when repainting a missing corner tile.',
    palette: [
      { name: 'Metro Cerulean', mineral: 'Cobalt-zinc glaze', hex: '#1F69A8' },
      { name: 'Atlantic Slate', mineral: 'Cobalt-manganese', hex: '#1C344C' },
      { name: 'Sea Glass', mineral: 'Copper-tin wash', hex: '#79AFBF' },
      { name: 'Calçada Cream', mineral: 'Satin white glaze', hex: '#F3EFE6' },
    ],
    accentColor: '#1F69A8',
    limestoneColor: '#DDD9CF',
    shutterColor: '#1C344C',
    groutColor: '#B8B8B4',
    seed: 71,
    missingTile: { col: 4, row: 3 },
    cracks: [
      {
        id: 'crack-m1',
        label: 'Expansion joint hairline',
        points: [
          [0.18, 0.28],
          [0.27, 0.34],
          [0.37, 0.31],
        ],
      },
      {
        id: 'crack-m2',
        label: 'Lower bay fracture',
        points: [
          [0.42, 0.68],
          [0.5, 0.74],
          [0.62, 0.78],
        ],
      },
    ],
    pasteUps: [
      {
        id: 'paste-tram-2',
        title: 'Cinemateca Portuguesa',
        subtitle: 'Ciclo de Verão',
        kind: 'tram-sticker',
        x: 0.12,
        y: 0.46,
        w: 0.34,
        h: 0.2,
        rotation: -3.8,
        accent: '#1F69A8',
        paper: '#F4F1E8',
        ink: '#172330',
      },
    ],
    drawTile: drawMariaKeilTile,
  },
];

/** Renders a full clean azulejo wall (including grout lines and optional custom repainted tile) onto a Canvas 2D context */
export function renderCleanFacadeWall(
  ctx: CanvasRenderingContext2D,
  facade: FacadeSpec,
  width: number,
  height: number,
  lightAngleRad: number,
  options?: {
    hideMissingTile?: boolean;
    repaintedTileCanvas?: HTMLCanvasElement | null;
  },
) {
  const tileW = width / facade.cols;
  const tileH = height / facade.rows;
  const grout = Math.max(1.5, Math.min(tileW, tileH) * 0.032);

  // Lime grout bed
  ctx.fillStyle = facade.groutColor;
  ctx.fillRect(0, 0, width, height);

  for (let row = 0; row < facade.rows; row++) {
    for (let col = 0; col < facade.cols; col++) {
      const x = col * tileW + grout * 0.5;
      const y = row * tileH + grout * 0.5;
      const w = tileW - grout;
      const h = tileH - grout;

      const isMissing =
        options?.hideMissingTile &&
        col === facade.missingTile.col &&
        row === facade.missingTile.row;

      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();

      if (isMissing) {
        if (options?.repaintedTileCanvas) {
          ctx.drawImage(options.repaintedTileCanvas, 0, 0, w, h);
          drawSubtleGlazeFinish(ctx, col, row, Math.min(w, h), lightAngleRad, facade.seed + 99);
        } else {
          // Raw Lisbon terracotta masonry & old lime mortar bed (tardoz)
          ctx.fillStyle = '#9C6248';
          ctx.fillRect(0, 0, w, h);
          // Mortar ridges
          ctx.strokeStyle = 'rgba(225, 214, 194, 0.45)';
          ctx.lineWidth = Math.max(2, w * 0.06);
          for (let i = -2; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * (h * 0.24));
            ctx.quadraticCurveTo(w * 0.5, i * (h * 0.24) + h * 0.08, w, i * (h * 0.24) - h * 0.04);
            ctx.stroke();
          }
          // Recessed shadow from surrounding tiles
          const inset = ctx.createLinearGradient(0, 0, w, h);
          inset.addColorStop(0, 'rgba(32, 18, 12, 0.52)');
          inset.addColorStop(0.28, 'rgba(32, 18, 12, 0.08)');
          inset.addColorStop(1, 'rgba(255, 232, 210, 0.14)');
          ctx.fillStyle = inset;
          ctx.fillRect(0, 0, w, h);
        }
      } else {
        ctx.scale(w / 100, h / 100);
        facade.drawTile(ctx, col, row, 100, lightAngleRad);
      }

      ctx.restore();
    }
  }
}

/** Procedurally paints realistic Lisbon street weathering onto two separate canvases:
 *  - sootCanvas: loose dry exhaust dust & soot (lifted briskly by the soft brush)
 *  - grimeCanvas: stubborn Atlantic salt bloom, damp moss in joints, mineral drip stains (needs damp sponge passes)
 */
export function generateWeatheringLayers(
  sootCtx: CanvasRenderingContext2D,
  grimeCtx: CanvasRenderingContext2D,
  facade: FacadeSpec,
  width: number,
  height: number,
) {
  sootCtx.clearRect(0, 0, width, height);
  grimeCtx.clearRect(0, 0, width, height);

  const seed = facade.seed;
  const tileW = width / facade.cols;
  const tileH = height / facade.rows;

  // --- LAYER 1: Dry street soot & dust (Brush clears this cleanly) ---
  const sootGrad = sootCtx.createLinearGradient(0, 0, 0, height);
  sootGrad.addColorStop(0, 'rgba(46, 42, 36, 0.42)');
  sootGrad.addColorStop(0.5, 'rgba(54, 48, 40, 0.52)');
  sootGrad.addColorStop(1, 'rgba(38, 34, 28, 0.72)');
  sootCtx.fillStyle = sootGrad;
  sootCtx.fillRect(0, 0, width, height);

  // Soft billowing soot clouds & dry exhaust streaks
  for (let i = 0; i < 65; i++) {
    const rx = hash2d(i, 1, seed) * width;
    const ry = hash2d(i, 2, seed) * height;
    const rad = (0.06 + hash2d(i, 3, seed) * 0.16) * width;
    const g = sootCtx.createRadialGradient(rx, ry, 0, rx, ry, rad);
    const alpha = 0.14 + hash2d(i, 4, seed) * 0.24;
    g.addColorStop(0, `rgba(48, 43, 36, ${alpha})`);
    g.addColorStop(1, 'rgba(48, 43, 36, 0)');
    sootCtx.fillStyle = g;
    sootCtx.beginPath();
    sootCtx.arc(rx, ry, rad, 0, Math.PI * 2);
    sootCtx.fill();
  }

  // Dry dust grain speckles
  for (let i = 0; i < 320; i++) {
    const px = hash2d(i, 10, seed) * width;
    const py = hash2d(i, 11, seed) * height;
    const r = 0.8 + hash2d(i, 12, seed) * 2.2;
    sootCtx.fillStyle = i % 3 === 0 ? 'rgba(130, 120, 102, 0.28)' : 'rgba(42, 38, 33, 0.26)';
    sootCtx.fillRect(px, py, r, r);
  }

  // --- LAYER 2: Stubborn mineral film, Atlantic salt bloom, and grout moss (Sponge lifts in 2-3 passes) ---
  // Overall aged tea/mineral patina film
  const film = grimeCtx.createLinearGradient(0, 0, 0, height);
  film.addColorStop(0, 'rgba(72, 66, 52, 0.32)');
  film.addColorStop(0.55, 'rgba(64, 58, 44, 0.42)');
  film.addColorStop(1, 'rgba(50, 48, 34, 0.62)');
  grimeCtx.fillStyle = film;
  grimeCtx.fillRect(0, 0, width, height);

  // Rainwater runoff drips from cornice / balcony above
  for (let i = 0; i < 16; i++) {
    const dx = hash2d(i, 21, seed) * width;
    const dripH = height * (0.24 + hash2d(i, 22, seed) * 0.56);
    const dripW = 6 + hash2d(i, 23, seed) * 18;
    const dg = grimeCtx.createLinearGradient(dx, 0, dx, dripH);
    dg.addColorStop(0, 'rgba(48, 44, 34, 0.56)');
    dg.addColorStop(0.6, 'rgba(60, 56, 40, 0.28)');
    dg.addColorStop(1, 'rgba(60, 56, 40, 0)');
    grimeCtx.fillStyle = dg;
    grimeCtx.fillRect(dx - dripW * 0.5, 0, dripW, dripH);
  }

  // Grout-line dampness & biological lichen/moss pockets
  for (let row = 0; row <= facade.rows; row++) {
    const y = row * tileH;
    grimeCtx.strokeStyle = row > facade.rows * 0.5 ? 'rgba(54, 68, 42, 0.52)' : 'rgba(64, 58, 44, 0.34)';
    grimeCtx.lineWidth = Math.max(3, tileH * 0.08);
    grimeCtx.beginPath();
    grimeCtx.moveTo(0, y);
    grimeCtx.lineTo(width, y);
    grimeCtx.stroke();
  }
  for (let col = 0; col <= facade.cols; col++) {
    const x = col * tileW;
    grimeCtx.strokeStyle = 'rgba(58, 56, 42, 0.28)';
    grimeCtx.lineWidth = Math.max(2.5, tileW * 0.065);
    grimeCtx.beginPath();
    grimeCtx.moveTo(x, 0);
    grimeCtx.lineTo(x, height);
    grimeCtx.stroke();
  }

  // Stubborn moss & salt efflorescence blooms
  for (let i = 0; i < 36; i++) {
    const bx = hash2d(i, 31, seed) * width;
    const by = (0.15 + hash2d(i, 32, seed) * 0.85) * height;
    const br = (0.04 + hash2d(i, 33, seed) * 0.09) * width;
    const isSalt = i % 3 === 0;
    const bg = grimeCtx.createRadialGradient(bx, by, 0, bx, by, br);
    if (isSalt) {
      // Chalky Atlantic salt efflorescence
      bg.addColorStop(0, 'rgba(218, 212, 198, 0.56)');
      bg.addColorStop(0.55, 'rgba(196, 188, 170, 0.24)');
      bg.addColorStop(1, 'rgba(196, 188, 170, 0)');
    } else {
      // Olive-brown Lisbon wall moss & soot pockets
      bg.addColorStop(0, 'rgba(58, 69, 43, 0.58)');
      bg.addColorStop(0.6, 'rgba(52, 54, 38, 0.24)');
      bg.addColorStop(1, 'rgba(52, 54, 38, 0)');
    }
    grimeCtx.fillStyle = bg;
    grimeCtx.beginPath();
    grimeCtx.arc(bx, by, br, 0, Math.PI * 2);
    grimeCtx.fill();
  }
}
