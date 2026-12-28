import type { Draw } from './drawing';

// His four-pixel mark, whole and large, with the rest of the strip left empty. It stands to the right, clear of the profile photo.

/** UADS's `Mark`, in its own units: each pixel is five across and seven from the next. */
const PIXELS = [[0, 0], [7, 0], [0, 7], [0, 14]] as const;
const [WIDE, TALL, SIDE] = [12, 19, 5];

const place = (w: number, h: number) => {
  const unit = (h * 0.62) / TALL;
  return { unit, left: w * 0.79 - (WIDE * unit) / 2, top: (h - TALL * unit) / 2 };
};

/** In solid ink. */
export const bigMark: Draw = (ctx, w, h, sheet) => {
  const { unit, left, top } = place(w, h);
  ctx.fillStyle = sheet.words;
  for (const [x, y] of PIXELS) ctx.fillRect(left + x * unit, top + y * unit, SIDE * unit, SIDE * unit);
};

/** The pixels step from ruled to loose: a solid, then lines, then lines that bend, then lines that have come free. */
export const markComingLoose: Draw = (ctx, w, h, sheet) => {
  const { unit, left, top } = place(w, h);
  const side = SIDE * unit;
  PIXELS.forEach(([px, py], n) => {
    const [x, y] = [left + px * unit, top + py * unit];
    // From the foot of the mark, up and across, so it loosens the way it's read: up, and to the right.
    const loose = [2, 3, 1, 0][n];
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, side, side);
    if (!loose) {
      ctx.fillStyle = sheet.words;
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.clip();
    ctx.strokeStyle = sheet.words;
    // Seven lines and the six spaces between them, so a ruled pixel starts and ends on a line and stays square.
    ctx.lineWidth = side / 13;
    const amount = [0, 0, 0.07, 0.17][loose];
    for (let i = -8; i < 22; i++) {
      ctx.beginPath();
      for (let s = -0.05; s <= 1.06; s += 0.02) {
        const v = (2 * i + 0.5) / 13;
        const bend = Math.sin(s * 5.6 + v * 1.1);
        ctx.lineTo(x + s * side, y + (v + amount * bend) * side);
      }
      ctx.stroke();
    }
    ctx.restore();
  });
};
