import { BROWN, type Sheet } from '@/systems/uads/components/ink';
import { change, manners, partsOf, PATRICK, pictures, WIDE, type Colors, type Mark, type Part, type Pictures } from '@/systems/uads/components/pixel-field';

// A mark as a thing that can be drawn any size, in any of its ways, on any paper, and handled. Everything that shows it draws it here:
// the sheet, each place it's in use, and the picture that's saved.

/** What a part can be made of. */
export const ways = manners;
export type Motion = 'still' | 'wave' | 'turn' | 'scatter';
export type Look = {
  mark: Mark;
  /** What each of its parts is made of. There are never more than six. */
  ways: string[];
  /** How much of the sheet it takes. */
  size: number;
  /** The space between pixels, in the mark's units. A pixel is 5. */
  gap: number;
  /** How many go across. */
  across: number;
  motion: Motion;
};
export const all = (way: string) => Array.from({ length: 6 }, () => way);
/** It opens as the logo is drawn everywhere else: a pixel is 5 and the space 2. It's at rest until it's handled. */
export const began: Look = { mark: PATRICK, ways: all('tile'), size: 0.72, gap: 2, across: 1, motion: 'still' };

export const colorsOf = (s: Sheet): Colors => ({ ink: s.words, line: s.line, onInk: s.dark ? BROWN : s.stock, stock: s.stock, paper: s.bg });
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** How far apart a mark's places are, and how much unit there is, on a sheet this size. A mark of two rows is drawn a little
 * larger than one of three, so the two weigh the same. */
export function measure(look: Look, w: number, h: number, parts: readonly Part[] = partsOf(look.mark)) {
  const pitch = WIDE + look.gap;
  const down = parts.map(p => p.row);
  const tall = pitch * (0.7 + (Math.max(...down) - Math.min(...down)) * 0.65) + WIDE;
  const many = clamp(look.across - 1);
  const cell = w / look.across;
  // The mark is taller than it's wide, so its rows are further apart than its columns.
  const row = cell * mix(1, 1.2, many);
  const unit = (mix(Math.min(w, h), row, many) * look.size) / tall;
  return { cell, row, unit, pitch };
}

const SCATTER = 4600;
/** Off in every direction, and together again. */
export const away = [[-1, -0.7], [1.1, -0.5], [-0.8, 0.45], [0.75, 0.9], [1, 0.3], [-0.5, 1]];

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
  /** Its parts, when it's on its way from one mark to another. Each has the number it has in the mark it's becoming. */
  parts?: readonly (Part & { part: number })[];
  /** How far each part has been pulled, in units. */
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
export function draw(ctx: CanvasRenderingContext2D, look: Look, sheet: Sheet, w: number, h: number, m: Moment, images: Pictures) {
  const colors = colorsOf(sheet);
  ctx.fillStyle = sheet.bg;
  ctx.fillRect(0, 0, w, h);
  const parts = m.parts ?? partsOf(look.mark).map((p, part) => ({ ...p, part }));
  const { cell, row: deep, unit, pitch } = measure(look, w, h, parts);
  const lean = m.lean ?? { x: 0, y: 0, on: 0 };
  const cols = look.across > 1 ? Math.ceil(look.across / 2) + 1 : 0;
  const rows = look.across > 1 ? Math.ceil(h / deep / 2) + 1 : 0;
  const reach = Math.min(w, h);
  for (let row = -rows; row <= rows; row++)
    for (let col = -cols; col <= cols; col++) {
      const [cx, cy] = [w / 2 + col * cell, h / 2 + row * deep];
      if (cx < -cell || cy < -cell || cx > w + cell || cy > h + cell) continue;
      parts.forEach(({ col: across, row: down, shape, skin, part: i }) => {
        const [px, py] = [across * pitch, down * pitch];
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
        const way = wayOf(look.ways[i]);
        const s = WIDE * unit * go.k;
        if (s < 0.4) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(go.turn);
        ctx.translate(-s / 2, -s / 2);
        change(ctx, c ? wayOf(c.from) : way, way, c?.t ?? 1, skin, s, colors, { lean: { x: lean.x * lean.on, y: lean.y * lean.on }, clock: m.clock, from: { x: px * unit, y: py * unit }, pictures: images, shape });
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

/** The part of the middle mark that's under a point, or null. */
export function pixelAt(look: Look, w: number, h: number, x: number, y: number) {
  const { unit, pitch } = measure(look, w, h);
  const half = (WIDE * unit) / 2 + 4;
  const i = partsOf(look.mark).findIndex(p => Math.abs(x - w / 2 - p.col * pitch * unit) < half && Math.abs(y - h / 2 - p.row * pitch * unit) < half);
  return i < 0 ? null : i;
}

export { pictures };
