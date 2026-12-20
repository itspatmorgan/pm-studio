import type { Sheet } from '@/systems/paper/components/ink';
import { manners, tiles, WIDE, type Colors } from '@/systems/paper/components/pixel-field';

// The mark as a thing that can be drawn any size, in any of its ways, on any paper, and handled. Everything that shows it draws it here:
// the sheet, each place it's in use, and the picture that's saved.

/** Every way there is to draw a pixel. Sand is one of the papers here, and repeating has a setting of its own. */
export const ways = manners.filter(m => m.id !== 'sand' && m.id !== 'repeated');
export type Motion = 'still' | 'wave' | 'turn' | 'scatter';
export type Look = {
  /** How each of the four is drawn. */
  ways: [string, string, string, string];
  /** How much of the sheet it takes. */
  size: number;
  /** The space between pixels, in the mark's units. A pixel is 5. */
  gap: number;
  /** How many go across. */
  across: number;
  motion: Motion;
};
/** It opens in tile, the same way for all four, so it's a mark before it's anything else. It's at rest until it's handled. */
export const began: Look = { ways: ['tile', 'tile', 'tile', 'tile'], size: 0.78, gap: 1, across: 1, motion: 'still' };

export const colorsOf = (s: Sheet): Colors => ({ ink: s.words, line: s.line, stock: s.stock, onStock: s.words, paper: s.bg });
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where each pixel is from the middle of the mark, and how much unit there is, on a sheet this size. */
export function measure(look: Look, w: number, h: number) {
  const pitch = WIDE + look.gap;
  const tall = pitch * 2 + WIDE;
  const many = clamp(look.across - 1);
  const cell = w / look.across;
  // The mark is taller than it's wide, so its rows are further apart than its columns.
  const row = cell * mix(1, 1.2, many);
  const unit = (mix(Math.min(w, h), row, many) * look.size) / tall;
  const at = [[-pitch / 2, -pitch], [pitch / 2, -pitch], [-pitch / 2, 0], [-pitch / 2, pitch]] as const;
  return { cell, row, unit, at };
}

const SCATTER = 4600;
/** Off in four directions, and together again. */
export const away = [[-1, -0.7], [1.1, -0.5], [-0.8, 0.45], [0.75, 0.9]];

/** What it's doing at one moment: where a pixel is, how large, and how far it's turned. */
function moved(motion: Motion, i: number, clock: number, along: number) {
  if (motion === 'wave') return { x: 0, y: 0, k: 1 - 0.34 * (0.5 + 0.5 * Math.sin(clock / 560 - along)), turn: 0 };
  if (motion === 'turn') {
    const t = (((clock - i * 170 - along * 60) % 2600) + 2600) % 2600;
    return { x: 0, y: 0, k: 1, turn: ease(clamp(t / 1100)) * (Math.PI / 2) };
  }
  if (motion === 'scatter') {
    const t = ((clock - i * 80) % SCATTER) / SCATTER;
    const out = t < 0 ? 0 : ease(clamp((t - 0.3) / 0.22)) * (1 - ease(clamp((t - 0.6) / 0.26)));
    return { x: away[i][0] * out * 6, y: away[i][1] * out * 6, k: 1 - out * 0.3, turn: out * (i % 2 ? 1 : -1) * Math.PI };
  }
  return { x: 0, y: 0, k: 1, turn: 0 };
}

export type Moment = {
  clock: number;
  /** How far each pixel has been pulled, in units. */
  pulled?: readonly { x: number; y: number }[];
  /** The pointer, from the middle of the sheet, in halves of it. */
  lean?: { x: number; y: number; on: number };
  /** Each pixel changing from one way to another: what it was, and how far along. */
  change?: readonly { from: string; t: number }[];
  /** The one that's picked out. */
  picked?: number | null;
};

const wayOf = (id: string) => ways.find(w => w.id === id) ?? ways[0];

/** Draws the sheet. `ctx` is already scaled, so `w` and `h` are in the page's pixels. */
export function draw(ctx: CanvasRenderingContext2D, look: Look, sheet: Sheet, w: number, h: number, m: Moment, images: HTMLImageElement[]) {
  const colors = colorsOf(sheet);
  ctx.fillStyle = sheet.bg;
  ctx.fillRect(0, 0, w, h);
  const { cell, row: deep, unit, at } = measure(look, w, h);
  const lean = m.lean ?? { x: 0, y: 0, on: 0 };
  const cols = look.across > 1 ? Math.ceil(look.across / 2) + 1 : 0;
  const rows = look.across > 1 ? Math.ceil(h / deep / 2) + 1 : 0;
  const reach = Math.min(w, h);
  for (let row = -rows; row <= rows; row++)
    for (let col = -cols; col <= cols; col++) {
      const [cx, cy] = [w / 2 + col * cell, h / 2 + row * deep];
      if (cx < -cell || cy < -cell || cx > w + cell || cy > h + cell) continue;
      at.forEach(([px, py], i) => {
        const go = moved(look.motion, i, m.clock, ((cx + px * unit - w / 2 + cy + py * unit - h / 2) / reach) * 5);
        const pull = m.pulled?.[i];
        let x = cx + (px + go.x + (pull?.x ?? 0)) * unit;
        let y = cy + (py + go.y + (pull?.y ?? 0)) * unit;
        // It gives way to the pointer, the nearest the most.
        const [dx, dy] = [(x - w / 2) / reach - (lean.x * w) / reach / 2, (y - h / 2) / reach - (lean.y * h) / reach / 2];
        const near = lean.on * Math.exp(-(dx * dx + dy * dy) / 0.04);
        const far = Math.hypot(dx, dy) || 1;
        x += (dx / far) * near * reach * 0.03;
        y += (dy / far) * near * reach * 0.03;
        const c = m.change?.[i];
        const changing = c && c.t < 1;
        const way = wayOf(changing && c.t < 0.5 ? c.from : look.ways[i]);
        const s = WIDE * unit * go.k * (changing ? ease(Math.abs(c.t - 0.5) * 2) : 1);
        if (s < 0.4) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(go.turn);
        ctx.translate(-s / 2, -s / 2);
        way.draw(ctx, i, s, colors, { x: lean.x * lean.on, y: lean.y * lean.on }, images);
        ctx.restore();
        if (m.picked === i && !row && !col) {
          const room = Math.max(5, unit * 0.45);
          ctx.strokeStyle = sheet.line;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.strokeRect(x - s / 2 - room, y - s / 2 - room, s + room * 2, s + room * 2);
          ctx.setLineDash([]);
        }
      });
    }
}

/** The pixel of the middle mark that's under a point, or null. */
export function pixelAt(look: Look, w: number, h: number, x: number, y: number) {
  const { unit, at } = measure(look, w, h);
  const half = (WIDE * unit) / 2 + 4;
  const i = at.findIndex(([px, py]) => Math.abs(x - w / 2 - px * unit) < half && Math.abs(y - h / 2 - py * unit) < half);
  return i < 0 ? null : i;
}

export { tiles };
