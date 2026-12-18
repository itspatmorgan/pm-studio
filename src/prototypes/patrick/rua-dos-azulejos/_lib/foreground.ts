// The street between you and the houses, when the window is held upright and there's room below them: the rest of the
// road, the near curb and the pavement under your feet. Each is cut from the same photo as the pavement along the houses
// (calcada-strip.jpg), so it's the same stone and asphalt in the same light, only nearer.

/** calcada-strip.jpg is 80 rows: the pavement, the curb and gutter, then the asphalt. */
const STRIP_ROWS = 80;
const PARTS = { pavement: [2, 44], curb: [44, 64], asphalt: [67, 80] } as const;

export interface Foreground {
  /** Each a picture's address. The asphalt and pavement repeat down as well as across; the curb only across. */
  asphalt: string;
  curb: string;
  pavement: string;
}

/**
 * One part of the strip. To repeat down, the same again turned over beneath it and from further along, so there's no
 * seam. The curb is turned over: the near one is the far one seen from the other side, gutter first.
 */
function cut(strip: HTMLImageElement, [from, to]: readonly [number, number], repeats: boolean): string {
  const ratio = strip.naturalHeight / STRIP_ROWS;
  const width = strip.naturalWidth;
  const rows = Math.round((to - from) * ratio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = repeats ? rows * 2 : rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const draw = (x: number) => ctx.drawImage(strip, 0, from * ratio, width, rows, x, 0, width, rows);
  if (repeats) draw(0);
  ctx.translate(0, repeats ? rows * 2 : rows);
  ctx.scale(1, -1);
  if (repeats) {
    const shift = Math.round(width * 0.43);
    draw(-shift);
    draw(width - shift);
  } else draw(0);
  return canvas.toDataURL('image/jpeg', 0.86);
}

/** Cuts the road, the near curb and the pavement in front of the houses from the pavement's photo. */
export function drawForeground(strip: HTMLImageElement): Foreground {
  return {
    asphalt: cut(strip, PARTS.asphalt, true),
    curb: cut(strip, PARTS.curb, false),
    pavement: cut(strip, PARTS.pavement, true),
  };
}
