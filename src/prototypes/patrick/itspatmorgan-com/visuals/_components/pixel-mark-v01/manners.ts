import tile1 from '@/systems/uads/assets/hosted-media/street/tile-1500.jpg';
import tile2 from '@/systems/uads/assets/hosted-media/street/tile-1700.jpg';
import tile3 from '@/systems/uads/assets/hosted-media/street/tile-1755.jpg';
import tile4 from '@/systems/uads/assets/hosted-media/street/tile-1895.jpg';
import { drawFill, type Fill } from '@/systems/uads/components/dividing-field';

// The ways there are to draw the mark. Each says how one of its four pixels is drawn, so any of them can turn into any other, a pixel at
// a time. They're measured in the mark's own units: a pixel is 5 wide, and the next is 7 along.

/** From the middle of the mark. Always these four. */
export const PIXELS = [[-3.5, -7], [3.5, -7], [-3.5, 0], [-3.5, 7]] as const;
export const WIDE = 5;

export type Colors = { ink: string; line: string; stock: string; onStock: string; paper: string };
/** Draws pixel `i`, `s` wide, from its top left corner. `lean` is where the pointer pulls, from -1 to 1. */
type Draw = (ctx: CanvasRenderingContext2D, i: number, s: number, c: Colors, lean: { x: number; y: number }, tiles: HTMLImageElement[]) => void;
export type Manner = { id: string; name: string; draw: Draw; /** How many go across. */ count?: number; /** On sand, not paper. */ stock?: boolean; /** How much its pixels swell as the wave passes. */ swell?: number };

const fills: Fill[] = ['up', 'across', 'rings', 'upright'];
const solid: Draw = (ctx, _, s, c) => {
  ctx.fillStyle = c.ink;
  ctx.fillRect(0, 0, s, s);
};

export const manners: Manner[] = [
  { id: 'solid', name: 'Solid', draw: solid },
  {
    id: 'hatched',
    name: 'Hatched',
    draw: (ctx, i, s, c) => {
      ctx.strokeStyle = ctx.fillStyle = c.line;
      ctx.lineWidth = Math.min(1, s / 18);
      drawFill(ctx, fills[i], Math.max(2, s / 13), 0, 0, s, s);
    },
  },
  {
    id: 'sand',
    name: 'On sand',
    stock: true,
    draw: (ctx, _, s, c) => {
      ctx.fillStyle = c.onStock;
      ctx.fillRect(0, 0, s, s);
    },
  },
  {
    id: 'depth',
    name: 'In depth',
    draw: (ctx, _, s, c, lean) => {
      const [x, y] = [(0.5 + lean.x * 0.7) * s * 0.36, (0.5 + lean.y * 0.7) * s * 0.36];
      ctx.lineWidth = Math.min(1, s / 18);
      ctx.strokeStyle = c.line;
      // Drawn from the back to the front, so its sides are the lines between.
      const steps = Math.max(5, Math.round(s / 9));
      for (let n = steps; n >= 0; n--) {
        ctx.fillStyle = n ? c.paper : c.stock;
        ctx.beginPath();
        ctx.rect((x * n) / steps, (y * n) / steps, s, s);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  { id: 'repeated', name: 'Repeated', count: 3, swell: 0.28, draw: solid },
  {
    id: 'itself',
    name: 'Made of itself',
    draw: (ctx, _, s, c) => {
      ctx.fillStyle = c.ink;
      const across = 3;
      const cell = s / across;
      const unit = cell / 28;
      for (let row = 0; row < across; row++)
        for (let col = 0; col < across; col++)
          for (const [x, y] of PIXELS) ctx.fillRect((col + 0.5) * cell + (x - 2.5) * unit, (row + 0.5) * cell + (y - 2.5) * unit, WIDE * unit, WIDE * unit);
    },
  },
  {
    id: 'line',
    name: 'In line',
    draw: (ctx, _, s, c) => {
      ctx.strokeStyle = c.line;
      ctx.lineWidth = Math.min(1.25, s / 14);
      for (let n = 0; n < 5; n++) {
        const inset = (n * s) / 10;
        ctx.strokeRect(inset, inset, s - inset * 2, s - inset * 2);
      }
    },
  },
  {
    id: 'tile',
    name: 'In tile',
    draw: (ctx, i, s, c, _, tiles) => {
      const tile = tiles[i];
      if (tile?.complete && tile.naturalWidth) ctx.drawImage(tile, 0, 0, s, s);
      else solid(ctx, i, s, c, _, tiles);
    },
  },
];

const glide = (t: number) => t * t * (3 - 2 * t);
/** How far an edge goes to pass all of a pixel, sides included, in pixels. */
const [BEFORE, PAST] = [-0.1, 1.45];

/** One way turning into another, `t` of the way there. The new one is drawn across the old at the size it is. A pixel never shrinks away
 * to change, since its lines stay as heavy and it ends as a bright speck. */
export function change(ctx: CanvasRenderingContext2D, from: Manner, to: Manner, t: number, i: number, s: number, c: Colors, lean: { x: number; y: number }, tiles: HTMLImageElement[]) {
  if (from === to || t >= 1) return to.draw(ctx, i, s, c, lean, tiles);
  if (t <= 0) return from.draw(ctx, i, s, c, lean, tiles);
  const edge = (BEFORE + (PAST - BEFORE) * glide(t)) * s;
  for (const [manner, x, w] of [[to, -s, edge + s], [from, edge, s * 3 - edge]] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, -s, w, s * 4);
    ctx.clip();
    manner.draw(ctx, i, s, c, lean, tiles);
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
