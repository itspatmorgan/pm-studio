// A drawing on a tile, kept as its strokes in one short string so it fits in a link. Two characters make a point on a
// 64 by 64 grid, and a dot ends a stroke.

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const GRID = 64;
const MOST_POINTS = 700;

export type Point = { x: number; y: number };

const digit = (value: number) => DIGITS[Math.max(0, Math.min(GRID - 1, Math.round(value)))]!;
export const encodePoint = ({ x, y }: Point) => digit(x) + digit(y);

export const isDrawing = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= MOST_POINTS * 2 + 200 && /^(?:(?:[\w-]{2})+\.)+$/.test(value);

/** Whether there's room for another point. A link can only be so long. */
export const hasRoom = (drawing: string) => drawing.length < MOST_POINTS * 2;

const strokesOf = (drawing: string): Point[][] =>
  drawing
    .split('.')
    .filter(Boolean)
    .map(stroke => (stroke.match(/../g) ?? []).map(two => ({ x: DIGITS.indexOf(two[0]!), y: DIGITS.indexOf(two[1]!) })));

/** Draws one line four times around the middle, the way tile patterns repeat. */
export function strokeAround(ctx: CanvasRenderingContext2D, size: number, points: Point[], color: string) {
  const middle = (GRID - 1) / 2;
  const unit = size / GRID;
  ctx.strokeStyle = color;
  ctx.lineWidth = size / 32;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let turn = 0; turn < 4; turn++) {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((turn * Math.PI) / 2);
    ctx.beginPath();
    for (const [i, point] of points.entries()) {
      const x = (point.x - middle) * unit;
      const y = (point.y - middle) * unit;
      if (i === 0) ctx.moveTo(x, y);
      ctx.lineTo(x + (i === 0 ? 0.1 : 0), y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/** The drawing on a white tile. */
export function drawingCanvas(drawing: string, size: number, color = '#1f4e9e', paper = '#f4efe2') {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size, size);
  for (const stroke of strokesOf(drawing)) strokeAround(ctx, size, stroke, color);
  return canvas;
}
