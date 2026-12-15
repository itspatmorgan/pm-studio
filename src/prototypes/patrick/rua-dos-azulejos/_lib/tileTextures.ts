import { hash2d } from '../_data/azulejos';
import type { EraStory } from '../_data/eras';

export interface TileTextureBundle {
  /** 2x2 repeating tile atlas (512x512, each quadrant is one tile of the 2x2 module) */
  albedoCanvas: HTMLCanvasElement;
  /** Matching tangent-space normal map (512x512) encoding relief, bevel cushion, and subtle craquelure */
  normalCanvas: HTMLCanvasElement;
}

/**
 * Generates a 512x512 2x2 repeating albedo atlas + physically inspired tangent-space normal map
 * for a historical Lisbon azulejo era.
 */
export function buildEraTextures(era: EraStory): TileTextureBundle {
  const atlasSize = 512;
  const tileSize = atlasSize / 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = atlasSize;
  albedoCanvas.height = atlasSize;
  const actx = albedoCanvas.getContext('2d');

  if (actx) {
    // Neutral light angle so 3D PBR lighting in WebGL2 owns the real specular highlights
    const neutralAngle = -Math.PI / 4;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        actx.save();
        actx.translate(col * tileSize, row * tileSize);
        if (era.drawTile) era.drawTile(actx, col, row, tileSize, neutralAngle);
        else {
          actx.fillStyle = era.palette.at(-1)!.hex;
          actx.fillRect(0, 0, tileSize, tileSize);
        }
        actx.restore();
      }
    }
  }

  const normalCanvas = buildNormalMapFromEra(era, atlasSize);
  return { albedoCanvas, normalCanvas };
}

/**
 * Builds a tangent-space normal map from an analytical height field tailored to each
 * Portuguese ceramic tradition (molded Ponta de Diamante pyramids, hand-cushioned tin glaze,
 * crisp Estampilha stencil edges, and subtle vintage craquelure).
 */
function buildNormalMapFromEra(era: EraStory, atlasSize: number): HTMLCanvasElement {
  const tileSize = atlasSize / 2;
  const heightField = new Float32Array(atlasSize * atlasSize);
  const strength = era.reliefStrength;

  for (let py = 0; py < atlasSize; py++) {
    const ty = py % tileSize;
    const v = ty / tileSize; // 0..1 within tile
    const cy = v - 0.5;

    for (let px = 0; px < atlasSize; px++) {
      const tx = px % tileSize;
      const u = tx / tileSize; // 0..1 within tile
      const cx = u - 0.5;

      // Subtle hand-molded cushion bevel at every tile's perimeter
      const edgeX = Math.min(u, 1 - u);
      const edgeY = Math.min(v, 1 - v);
      const edge = Math.min(edgeX, edgeY);
      const bevel = Math.min(1, edge / 0.055);
      let h = bevel * 0.32;

      // Gentle hand-fired pillow warp across the tin-glaze face
      h += (1 - (cx * cx + cy * cy) * 2.1) * 0.12;

      if (era.id === 'ponta-de-diamante-alfama') {
        // Molded 4-facet pyramid relief (Ponta de Diamante)
        const distCheb = Math.max(Math.abs(cx), Math.abs(cy));
        const pyramid = Math.max(0, 1 - distCheb * 2.25);
        // Corner bosses where 4 tiles meet
        const cornerDist = Math.hypot(Math.min(u, 1 - u), Math.min(v, 1 - v));
        const boss = Math.max(0, 1 - cornerDist * 5.2) * 0.35;
        h += (pyramid * 0.95 + boss) * strength;
      } else if (era.id === 'pombaline-bica') {
        // Subtle radial medallion rise & corner star bosses
        const r = Math.hypot(cx, cy);
        const rosette = Math.cos(r * Math.PI * 3.0) * 0.14 * Math.max(0, 1 - r * 1.8);
        const cornerR = Math.hypot(Math.min(u, 1 - u), Math.min(v, 1 - v));
        const cornerStar = Math.max(0, 1 - cornerR * 3.8) * 0.25;
        h += (rosette + cornerStar) * strength;
      } else if (era.id === 'estampilha-camelia-lapa') {
        // Stencil glaze edge ridge + subtle petal embossing
        const r = Math.hypot(cx, cy);
        const angle = Math.atan2(cy, cx);
        const petals = Math.pow(Math.abs(Math.cos(angle * 4)), 1.5) * Math.exp(-r * 3.2) * 0.32;
        h += petals * strength;
      } else if (era.id === 'viuva-lamego-intendente') {
        // Raised garland ring & polychrome medallion bead
        const r = Math.hypot(cx, cy);
        const ring = Math.exp(-Math.pow((r - 0.28) * 14, 2)) * 0.42;
        const center = Math.exp(-r * r * 35) * 0.28;
        h += (ring + center) * strength;
      } else {
        // Modernist satin glaze: ultra-clean architectural flatness with fine edge chamfer
        h += Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.06;
      }

      // Micro glaze ripples (hand-dipped tin glaze organic shimmer)
      const ripple =
        Math.sin(px * 0.09 + py * 0.04) * 0.012 + Math.cos(px * 0.05 - py * 0.11) * 0.012;
      h += ripple;

      heightField[py * atlasSize + px] = h;
    }
  }

  return heightFieldToNormalCanvas(heightField, atlasSize, 2.8);
}

/**
 * Converts a scalar heightfield into an RGB tangent-space normal map canvas.
 */
export function heightFieldToNormalCanvas(
  heightField: Float32Array,
  size: number,
  bumpScale: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    const yUp = (y - 1 + size) % size;
    const yDn = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xLt = (x - 1 + size) % size;
      const xRt = (x + 1) % size;

      const hL = heightField[y * size + xLt];
      const hR = heightField[y * size + xRt];
      const hU = heightField[yUp * size + x];
      const hD = heightField[yDn * size + x];

      const dx = (hL - hR) * bumpScale;
      const dy = (hU - hD) * bumpScale;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Generates a normal map dynamically from the user's painted tile canvas.
 * In 'aresta' mode, painted strokes and edges create raised ceramic glaze ridges;
 * in 'majolica' mode, the glaze stays smoothly cushioned with subtle hand-dipped undulation.
 */
export function buildNormalMapFromPaintCanvas(
  paintCanvas: HTMLCanvasElement,
  reliefMode: 'majolica' | 'aresta',
): HTMLCanvasElement {
  const size = 256;
  const sample = document.createElement('canvas');
  sample.width = size;
  sample.height = size;
  const sctx = sample.getContext('2d');
  if (!sctx) return sample;

  sctx.drawImage(paintCanvas, 0, 0, size, size);
  const pixels = sctx.getImageData(0, 0, size, size).data;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const edge = Math.min(Math.min(u, 1 - u), Math.min(v, 1 - v));
      const bevel = Math.min(1, edge / 0.06);
      const cx = u - 0.5;
      const cy = v - 0.5;
      let h = bevel * 0.3 + (1 - (cx * cx + cy * cy) * 1.9) * 0.1;

      const idx = (y * size + x) * 4;
      const r = pixels[idx] / 255;
      const g = pixels[idx + 1] / 255;
      const b = pixels[idx + 2] / 255;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;

      if (reliefMode === 'aresta') {
        // Raised clay & thick glaze relief wherever pigment contrasts against tin-white
        const pigmentThickness = Math.max(0, 0.92 - lum);
        h += pigmentThickness * 0.55;
      } else {
        // Subtle thick brush-glaze sheen on flat majolica
        h += Math.max(0, 0.92 - lum) * 0.12;
      }

      heightField[y * size + x] = h;
    }
  }

  return heightFieldToNormalCanvas(heightField, size, reliefMode === 'aresta' ? 3.2 : 1.7);
}

/**
 * Generates the terracotta clay back (*tardoz*) texture seen when a user flips a tile in 3D.
 */
export function buildTerracottaBackCanvas(): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Warm Lisbon terracotta clay base
  ctx.fillStyle = '#b96946';
  ctx.fillRect(0, 0, size, size);

  // Subtle kiln baking mottling
  for (let i = 0; i < 60; i++) {
    const x = hash2d(i, 1, 7) * size;
    const y = hash2d(i, 2, 7) * size;
    const r = 12 + hash2d(i, 3, 7) * 44;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(130, 58, 32, 0.22)' : 'rgba(220, 152, 114, 0.16)');
    g.addColorStop(1, 'rgba(130, 58, 32, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Traditional diagonal mortar-grip ribs pressed into the back of Portuguese tiles
  ctx.strokeStyle = 'rgba(92, 42, 22, 0.32)';
  ctx.lineWidth = 4;
  for (let i = -size; i < size * 2; i += 22) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  // Impressed Lisbon workshop medallion stamp in center
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.strokeStyle = 'rgba(72, 31, 16, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(66, 28, 14, 0.68)';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LISBOA', 0, -10);
  ctx.font = '500 10px ui-monospace, monospace';
  ctx.fillText('AZULEJO', 0, 9);
  ctx.restore();

  // Clay speckle grain
  for (let i = 0; i < 420; i++) {
    const x = hash2d(i, 10, 9) * size;
    const y = hash2d(i, 11, 9) * size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(242, 210, 184, 0.22)' : 'rgba(68, 30, 16, 0.24)';
    ctx.fillRect(x, y, 2, 2);
  }

  return canvas;
}
