import { ribbonLines, ribbonSet, ruledToRibbon, RIBBON } from './ruled-to-ribbon';
import type { Draw } from './drawing';

// The ribbon of v18 with his mark on it, in two ways.

/** UADS's `Mark`, in its own units: each pixel is five across and seven from the next, and the four stand 12 by 19. */
const PIXELS = [[0, 0], [7, 0], [0, 7], [0, 14]] as const;

/** The mark's four squares, by its middle and how tall it is, in the strip's own width and height. */
const squares = (w: number, h: number, [x, y]: [number, number], tall: number) => {
  const unit = (h * tall) / 19;
  return PIXELS.map(([px, py]) => [w * x + (px - 6) * unit, h * y + (py - 9.5) * unit, 5 * unit] as const);
};

/** Small and solid in the open paper under the ribbon's arch, as a maker signs a print. Clear of the photo, and of what X can crop. */
export const signed = (set = RIBBON, mark = { across: 0.58, down: 0.79, tall: 0.15 }): Draw => (ctx, w, h, sheet) => {
  ribbonSet(set)(ctx, w, h, sheet);
  ctx.fillStyle = sheet.words;
  for (const [x, y, side] of squares(w, h, [mark.across, mark.down], mark.tall)) ctx.fillRect(x, y, side, side);
};
export const ribbonSigned = signed();

/** Drawn by the ribbon itself: its lines are heavier where they pass through the four pixels, as on a banknote. */
export const ribbonEngraved: Draw = (ctx, w, h, sheet) => {
  ruledToRibbon(ctx, w, h, sheet);
  const pixels = squares(w, h, [0.85, 0.47], 0.4);
  ctx.save();
  ctx.beginPath();
  for (const [x, y, side] of pixels) ctx.rect(x, y, side, side);
  ctx.clip();
  ctx.strokeStyle = sheet.words;
  ctx.lineWidth = h * 0.0125;
  ribbonLines(ctx, w, h);
  // An edge, half of it cut away by the clip, so a pixel is square wherever the lines happen to cross it.
  ctx.lineWidth = h * 0.012;
  ctx.lineJoin = 'miter';
  for (const [x, y, side] of pixels) ctx.strokeRect(x, y, side, side);
  ctx.restore();
};
