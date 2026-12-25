import tile1 from '../../assets/hosted-media/street/tile-1500.jpg';
import tile2 from '../../assets/hosted-media/street/tile-1700.jpg';
import tile3 from '../../assets/hosted-media/street/tile-1755.jpg';
import tile4 from '../../assets/hosted-media/street/tile-1895.jpg';
import { drawFill, type Fill } from '../dividing-field';
import { trace, WIDE, type Part, type Shape } from './parts';

// The ways there are to draw a mark. Each says how one of its parts is drawn, so any of them can turn into any other, a pixel at
// a time. They're measured in the mark's own units: a pixel is 5 wide, and the next is 7 along.

export type Colors = { ink: string; line: string; stock: string; onStock: string; paper: string };
/** What there is to know about the part being drawn, beside its size. */
export type About = { /** Where the pointer pulls, from -1 to 1. */ lean: { x: number; y: number }; tiles: HTMLImageElement[]; /** Its outline, or none for a pixel. */ shape: Shape | null; /** The whole mark it's a part of. */ whole: readonly Part[] };
/** Draws part `i`, `s` wide, from the top left corner of its place. One that isn't a pixel can reach `over` its place on every side, and
    is cut to its outline afterward, unless the manner does that `itself`. */
type Draw = (ctx: CanvasRenderingContext2D, i: number, s: number, c: Colors, about: About, over: number) => void;
export type Manner = { id: string; name: string; draw: Draw; /** How many go across. */ count?: number; /** On sand, not paper. */ stock?: boolean; /** How much its pixels swell as the wave passes. */ swell?: number; /** It draws along the outline, so it isn't cut to it. */ outlines?: boolean };

const fills: Fill[] = ['up', 'across', 'rings', 'upright'];
const solid: Draw = (ctx, _, s, c, __, over) => {
  ctx.fillStyle = c.ink;
  ctx.fillRect(-over, -over, s + over * 2, s + over * 2);
};
/** The outline of a part, or the square a pixel is. */
const around = (ctx: CanvasRenderingContext2D, shape: Shape | null, s: number, x = 0, y = 0) => {
  ctx.beginPath();
  if (shape) trace(ctx, shape, s, x, y);
  else ctx.rect(x, y, s, s);
};

/** The middle of an outline's body, which for a cursor is between its tip and its notch. */
const middleOf = (shape: Shape): [number, number] => {
  let [area, x, y] = [0, 0, 0];
  shape.forEach(([ax, ay], i) => {
    const [bx, by] = shape[(i + 1) % shape.length];
    const cross = ax * by - bx * ay;
    area += cross;
    x += (ax + bx) * cross;
    y += (ay + by) * cross;
  });
  return [x / (area * 3), y / (area * 3)];
};

export const manners: Manner[] = [
  { id: 'solid', name: 'Solid', draw: solid },
  {
    id: 'hatched',
    name: 'Hatched',
    draw: (ctx, i, s, c, _, over) => {
      ctx.strokeStyle = ctx.fillStyle = c.line;
      ctx.lineWidth = Math.min(1, s / 18);
      drawFill(ctx, fills[i % fills.length], Math.max(2, s / 13), -over, -over, s + over * 2, s + over * 2);
    },
  },
  {
    id: 'sand',
    name: 'On sand',
    stock: true,
    draw: (ctx, _, s, c, __, over) => {
      ctx.fillStyle = c.onStock;
      ctx.fillRect(-over, -over, s + over * 2, s + over * 2);
    },
  },
  {
    id: 'depth',
    name: 'In depth',
    outlines: true,
    draw: (ctx, _, s, c, { lean, shape }) => {
      const [x, y] = [(0.5 + lean.x * 0.7) * s * 0.36, (0.5 + lean.y * 0.7) * s * 0.36];
      ctx.lineWidth = Math.min(1, s / 18);
      ctx.strokeStyle = c.line;
      // Drawn from the back to the front, so its sides are the lines between.
      const steps = Math.max(5, Math.round(s / 9));
      for (let n = steps; n >= 0; n--) {
        ctx.fillStyle = n ? c.paper : c.stock;
        around(ctx, shape, s, (x * n) / steps, (y * n) / steps);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  { id: 'repeated', name: 'Repeated', count: 3, swell: 0.28, draw: solid },
  {
    id: 'itself',
    name: 'Made of itself',
    draw: (ctx, _, s, c, { shape, whole }) => {
      ctx.fillStyle = c.ink;
      const cell = s / 3;
      const unit = cell / 28;
      const w = WIDE * unit;
      const [first, last] = shape ? [-2, 5] : [0, 3];
      for (let row = first; row < last; row++)
        for (let col = first; col < last; col++)
          for (const part of whole) {
            const [x, y] = [(col + 0.5) * cell + part.col * 7 * unit - w / 2, (row + 0.5) * cell + part.row * 7 * unit - w / 2];
            if (!part.shape) {
              ctx.fillRect(x, y, w, w);
              continue;
            }
            around(ctx, part.shape, w, x, y);
            ctx.fill();
          }
    },
  },
  {
    id: 'line',
    name: 'In line',
    outlines: true,
    draw: (ctx, _, s, c, { shape }) => {
      ctx.strokeStyle = c.line;
      ctx.lineWidth = Math.min(1.25, s / 14);
      for (let n = 0; n < 5; n++) {
        // Each is the same outline, drawn in toward the middle of its body.
        const k = 1 - n / 5;
        const [mx, my] = shape ? middleOf(shape) : [0.5, 0.5];
        around(ctx, shape, s * k, mx * s * (1 - k), my * s * (1 - k));
        ctx.stroke();
      }
    },
  },
  {
    id: 'tile',
    name: 'In tile',
    draw: (ctx, i, s, c, about, over) => {
      const tile = about.tiles[i % about.tiles.length];
      if (tile?.complete && tile.naturalWidth) ctx.drawImage(tile, -over, -over, s + over * 2, s + over * 2);
      else solid(ctx, i, s, c, about, over);
    },
  },
];

const glide = (t: number) => t * t * (3 - 2 * t);
/** How far past its place a part that isn't a pixel can reach, in pixels. */
const OVER = 0.4;
/** How far an edge goes to pass all of a pixel, sides included, in pixels. */
const PAST = 1.45;

/** A part in one manner, cut to its outline if it isn't a pixel. */
function put(ctx: CanvasRenderingContext2D, manner: Manner, i: number, s: number, c: Colors, about: About) {
  if (!about.shape || manner.outlines) return manner.draw(ctx, i, s, c, about, 0);
  ctx.save();
  around(ctx, about.shape, s);
  ctx.clip();
  manner.draw(ctx, i, s, c, about, OVER * s);
  ctx.restore();
}

/** One way turning into another, `t` of the way there. The new one is drawn across the old at the size it is. A pixel never shrinks away
 * to change, since its lines stay as heavy and it ends as a bright speck. */
export function change(ctx: CanvasRenderingContext2D, from: Manner, to: Manner, t: number, i: number, s: number, c: Colors, about: About) {
  if (from === to || t >= 1) return put(ctx, to, i, s, c, about);
  if (t <= 0) return put(ctx, from, i, s, c, about);
  const before = about.shape ? -OVER : -0.1;
  const edge = (before + (PAST - before) * glide(t)) * s;
  for (const [manner, x, w] of [[to, -s, edge + s], [from, edge, s * 3 - edge]] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, -s, w, s * 4);
    ctx.clip();
    put(ctx, manner, i, s, c, about);
    ctx.restore();
  }
}

let loaded: HTMLImageElement[] | undefined;
/** The four tiles, from the street, and a word when each has come. */
export function tiles(then: () => void) {
  loaded ??= [tile1, tile2, tile3, tile4].map(src => Object.assign(new Image(), { src }));
  loaded.forEach(t => !t.complete && t.addEventListener('load', then, { once: true }));
  return loaded;
}
