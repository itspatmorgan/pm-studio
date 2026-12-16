// Lines the houses up. Each photo has its roof and its pavement at slightly different heights, so each is drawn a
// little larger or smaller, and higher or lower, until both meet the same two lines along the whole street.
import type { CSSProperties } from 'react';

/** Where a house's roof starts and its wall meets the pavement, down its photo, in a photo 1280 tall. */
export interface Level {
  roof: number;
  ground: number;
}

const TALL = 1280;
/** The street's own two lines. The roof is as high as the highest photo's, so no photo leaves a gap above it. */
const STREET: Level = { roof: 28, ground: 1190 };

function fit({ roof, ground }: Level) {
  const scale = (STREET.ground - STREET.roof) / (ground - roof);
  return { scale, top: (STREET.roof - roof * scale) / TALL };
}

/** For the element around a photo, in a frame as tall as the street. */
export function levelStyle(level: Level): CSSProperties {
  const { scale, top } = fit(level);
  return { position: 'relative', height: `${scale * 100}%`, top: `${top * 100}%` };
}

/**
 * Draws a photo, and anything laid over it, as it stands on the street, with the street's top at 0 and its height
 * `size` × 1280. Returns its width, and with no canvas only that.
 */
export function drawLeveled(
  ctx: CanvasRenderingContext2D | null,
  { layers, shape, level, crop = 0 }: { layers: CanvasImageSource[]; shape: number; level: Level; crop?: number },
  left: number,
  size: number,
): number {
  const { scale, top } = fit(level);
  const height = TALL * scale * size;
  const whole = height * shape;
  const width = whole * (1 - crop * 2);
  if (!ctx) return width;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, width, TALL * size);
  ctx.clip();
  for (const layer of layers) ctx.drawImage(layer, left - whole * crop, top * TALL * size, whole, height);
  ctx.restore();
  return width;
}

/**
 * The left-hand edge of a house as it stands on the street, for the house that will stand beside it. It's gray and soft:
 * its lines still show, but the model can't copy its tiles.
 */
export function leveledEdge(photo: HTMLImageElement, level: Level, share: number): HTMLCanvasElement {
  const standing = { layers: [photo], shape: photo.width / photo.height, level };
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(drawLeveled(null, standing, 0, 1) * share);
  canvas.height = TALL;
  const ctx = canvas.getContext('2d')!;
  ctx.filter = 'grayscale(1) blur(5px)';
  // The road runs on below a photo that ends early.
  ctx.drawImage(photo, 0, photo.height - 2, photo.width * share, 2, 0, TALL / 2, canvas.width, TALL / 2);
  drawLeveled(ctx, standing, 0, 1);
  return canvas;
}

/**
 * Finds a new photo's level. The roof is where the sky ends, and the pavement is where smooth stone turns to cobbles.
 * Both are looked for only near where the model is asked to put them.
 */
export function measureLevel(photo: HTMLImageElement): Level {
  const width = Math.round((photo.width / photo.height) * TALL);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = TALL;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(photo, 0, 0, width, TALL);
  const { data } = ctx.getImageData(0, 0, width, TALL);
  const light = (x: number, y: number) => {
    const at = (y * width + x) * 4;
    return 0.3 * data[at]! + 0.59 * data[at + 1]! + 0.11 * data[at + 2]!;
  };

  const tops: number[] = [];
  for (let x = Math.round(width * 0.05); x < width * 0.95; x++) {
    let sky = 0;
    for (let y = 2; y < 10; y++) sky += light(x, y) / 8;
    let y = 10;
    while (y < 110 && Math.abs(light(x, y) - sky) < 45) y++;
    tops.push(y);
  }
  tops.sort((a, b) => a - b);

  const roughness = (y: number) => {
    let sum = 0;
    for (let x = 8; x < width - 11; x++) sum += Math.min(40, Math.abs(light(x, y) - light(x + 3, y)));
    return sum / (width - 19);
  };
  const rows = Array.from({ length: TALL }, (_, y) => (y < 1120 ? 0 : roughness(y)));
  let ground = STREET.ground;
  let most = 0;
  for (let y = 1150; y < 1250; y++) {
    let change = 0;
    for (let away = 1; away <= 22; away++) change += rows[y + away]! - rows[y - away]!;
    if (change > most) {
      most = change;
      ground = y;
    }
  }
  return { roof: tops[Math.floor(tops.length * 0.2)]!, ground };
}
