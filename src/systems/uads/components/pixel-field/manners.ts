import tile1 from '../../assets/hosted-media/street/tile-1500.jpg';
import tile2 from '../../assets/hosted-media/street/tile-1700.jpg';
import tile3 from '../../assets/hosted-media/street/tile-1755.jpg';
import tile4 from '../../assets/hosted-media/street/tile-1895.jpg';
import contours from '../../assets/images/contours.webp';
import { drawFill, type Fill } from '../dividing-field';
import { trace, type Shape } from './parts';

// What a mark can be made of: ink, and then what's in the rest of his work, the street's tiles, the Pattern Engine's drawings and the
// site's own hatching. Each says how one part is drawn, so any of them can turn into any other, a part at a time.

export type Colors = { ink: string; /** What's drawn on ink. */ onInk: string; line: string; stock: string; paper: string };
/** What there is to know about the part being drawn, beside its size. */
export type About = { /** Where the pointer pulls, from -1 to 1. */ lean: { x: number; y: number }; /** How long it's been moving. */ clock: number; /** From the middle of the mark to the middle of this part. */ from: { x: number; y: number }; pictures: Pictures; /** Its outline, or none for a pixel. */ shape: Shape | null };
/** Draws a part that wears skin `i`, `s` wide, from the top left corner of its place. One that isn't a pixel can reach `over` its place on every side, and
    is cut to its outline afterward, unless it `outlines` itself. */
type Draw = (ctx: CanvasRenderingContext2D, i: number, s: number, c: Colors, about: About, over: number) => void;
export type Manner = { id: string; name: string; draw: Draw; /** It draws along the outline, so it isn't cut to it. */ outlines?: boolean };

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

/** The drawing in the colors of what it's on, kept, since every frame takes a piece of it. */
const tinted = new Map<string, HTMLCanvasElement>();
function inked(drawing: HTMLImageElement, c: Colors) {
  const key = c.ink + c.onInk;
  const had = tinted.get(key);
  if (had) return had;
  const out = Object.assign(document.createElement('canvas'), { width: drawing.naturalWidth, height: drawing.naturalHeight });
  const ctx = out.getContext('2d')!;
  ctx.drawImage(drawing, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = c.onInk;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = c.ink;
  ctx.fillRect(0, 0, out.width, out.height);
  tinted.set(key, out);
  return out;
}

export const manners: Manner[] = [
  { id: 'ink', name: 'Ink', draw: solid },
  {
    id: 'tile',
    name: 'Tile',
    draw: (ctx, i, s, c, about, over) => {
      const tile = about.pictures.tiles[i % about.pictures.tiles.length];
      if (tile && ready(tile)) ctx.drawImage(tile, -over, -over, s + over * 2, s + over * 2);
      else solid(ctx, i, s, c, about, over);
    },
  },
  {
    // One drawing behind all the parts, which are windows onto it. It drifts, and its lines keep their weight at any size.
    id: 'contours',
    name: 'Contours',
    draw: (ctx, i, s, c, about, over) => {
      const { drawing } = about.pictures;
      if (!ready(drawing)) return solid(ctx, i, s, c, about, over);
      const whole = inked(drawing, c);
      const k = Math.max(0.18, s / 330);
      const wide = (s + over * 2) / k;
      const along = (from: number, drift: number) => Math.max(0, Math.min(whole.width - wide, whole.width / 2 + from / k - wide / 2 + drift));
      const drift = Math.min(150, whole.width * 0.1);
      ctx.drawImage(whole, along(about.from.x, Math.sin(about.clock / 5200) * drift - about.lean.x * 30), along(about.from.y, Math.sin(about.clock / 7400) * drift - about.lean.y * 30), wide, wide, -over, -over, s + over * 2, s + over * 2);
    },
  },
  {
    id: 'relief',
    name: 'Relief',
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
  {
    id: 'hatched',
    name: 'Hatching',
    draw: (ctx, i, s, c, _, over) => {
      ctx.strokeStyle = ctx.fillStyle = c.line;
      ctx.lineWidth = Math.max(0.6, Math.min(1.25, s / 24));
      drawFill(ctx, fills[i % fills.length], Math.max(2.5, s / 13), -over, -over, s + over * 2, s + over * 2);
    },
  },
  {
    id: 'line',
    name: 'Line',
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

export type Pictures = { tiles: HTMLImageElement[]; drawing: HTMLImageElement };
const ready = (picture: HTMLImageElement | undefined) => !!picture?.complete && picture.naturalWidth > 0;
let loaded: Pictures | undefined;
/** Four tiles from the street and a drawing by the Pattern Engine, and a word as each comes. */
export function pictures(then: () => void) {
  const load = (src: string) => Object.assign(new Image(), { src });
  loaded ??= { tiles: [tile1, tile2, tile3, tile4].map(load), drawing: load(contours) };
  [...loaded.tiles, loaded.drawing].forEach(p => !p.complete && p.addEventListener('load', then, { once: true }));
  return loaded;
}
