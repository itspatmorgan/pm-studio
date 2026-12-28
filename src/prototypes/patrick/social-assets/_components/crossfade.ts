import { drawCell, parts, plan, random, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import { drawn, lay, loose, type Kind } from '@/systems/uads/components/wings';
import type { Sheet } from '@/systems/uads/components/ink';
import type { Draw } from './drawing';

// A plan and a field of feathers, each a whole texture, crossing over in the middle: the plan fades out to the right as the feathers fade
// in, so through the middle half of the strip there's both. It's how Design Studio's page crosses its free lines with its strict grid. Nothing
// changes into anything. Structure is on the left, under the profile photo, and what grows is on the right.

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const KINDS: Kind[] = ['barbs', 'half', 'blank', 'barbs', 'half', 'stock', 'half', 'barbs', 'blank'];
type Layer = (ctx: CanvasRenderingContext2D) => void;

/** Draws a layer on its own, then fades it across the strip, from one place to another. */
function faded(ctx: CanvasRenderingContext2D, w: number, h: number, sheet: Sheet, [from, to]: [number, number], falling: boolean, layer: Layer) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 });
  const own = canvas.getContext('2d')!;
  own.setTransform(2, 0, 0, 2, 0, 0);
  own.lineJoin = own.lineCap = 'round';
  own.strokeStyle = own.fillStyle = sheet.line;
  layer(own);
  const mask = own.createLinearGradient(from * w, 0, to * w, 0);
  // Eased, so neither end of the fade shows as an edge.
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const s = t * t * (3 - 2 * t);
    mask.addColorStop(t, `rgba(0,0,0,${falling ? 1 - s : s})`);
  }
  own.globalAlpha = 1;
  own.globalCompositeOperation = 'destination-in';
  own.fillStyle = mask;
  own.fillRect(0, 0, w, h);
  ctx.drawImage(canvas, 0, 0, w, h);
}

const planLayer = (w: number, h: number, sheet: Sheet): Layer => ctx => {
  const box: Rect = { x: -30, y: -26, w: w * 0.92 + 30, h: h + 52 };
  ctx.lineWidth = 1.25;
  const walk = (node: Node, r: Rect) => {
    if (!node.kids) return drawCell(ctx, node, r, sheet.bg, sheet.dark, sheet.stock);
    node.grown = 1;
    const [a, b] = parts(node, r);
    walk(node.kids[0], a);
    walk(node.kids[1], b);
  };
  walk(plan(box.w / box.h, Math.round((box.w / box.h) * 46), 31), box);
};

/** `along` and `across` are how far apart feathers are on the current, in strip heights. Closer than a feather is long, they overlap. */
const featherLayer = (w: number, h: number, sheet: Sheet, { along, across, long }: { along: number; across: number; long: number }): Layer => ctx => {
  const colors = { bg: sheet.bg, ink: sheet.line, stock: sheet.stock };
  const rand = random(17);
  const current = (x: number, y: number) => -0.42 + 0.34 * Math.sin((x / h) * 1.35 + 0.5) + 0.16 * Math.sin((y / h) * 2.4 + (x / h) * 0.6);
  // Rows run up to the right, as the feathers do on average, and every other one is half a step along.
  const [c, s] = [Math.cos(-0.42), Math.sin(-0.42)];
  const reach = Math.hypot(w, h);
  const spots: { x: number; y: number; at: number; n: number }[] = [];
  for (let row = -Math.ceil(reach / (across * h)); row * across * h < reach; row++)
    for (let col = -4; col * along * h < reach * 1.2; col++) {
      const u = (col + (row & 1 ? 0.5 : 0) + (rand() - 0.5) * 0.32) * along * h;
      const v = (row + (rand() - 0.5) * 0.34) * across * h;
      const [x, y] = [u * c - v * s, u * s + v * c];
      if (x < w * 0.12 || x > w + h * 0.3 || y < -h * 0.25 || y > h * 1.25) continue;
      spots.push({ x, y, at: u, n: row * 5 + col * 2 });
    }
  // From the front of the current back, so each lies over the one ahead of it.
  spots.sort((a, b) => b.at - a.at);
  for (const { x, y, n } of spots) {
    const f = loose(1, 0.2, KINDS[((n % KINDS.length) + KINDS.length) % KINDS.length]);
    const size = h * long * mix(0.9, 1.1, rand());
    drawn(f, size);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(current(x, y) + (rand() - 0.5) * 0.26);
    ctx.translate(-size / 2, 0);
    lay(ctx, f, colors, sheet.dark);
    ctx.restore();
  }
};

export const crossfade = (field: { along: number; across: number; long: number }): Draw => (ctx, w, h, sheet) => {
  faded(ctx, w, h, sheet, [0.3, 0.88], true, planLayer(w, h, sheet));
  faded(ctx, w, h, sheet, [0.22, 0.78], false, featherLayer(w, h, sheet, field));
};
