import { drawCell, parts, plan, random, type Node, type Rect } from '@/systems/uads/components/dividing-field/cells';
import type { Draw } from './drawing';

// The plan from the banners, behind a window: whole along the top, and coming to an end a cell at a time down its left side.
export const planBehind: Draw = (ctx, w, h, sheet) => {
  const rand = random(4);
  const cells: { node: Node; r: Rect }[] = [];
  const walk = (node: Node, r: Rect) => {
    if (!node.kids) return void cells.push({ node, r });
    node.grown = 1;
    const [a, b] = parts(node, r);
    walk(node.kids[0], a);
    walk(node.kids[1], b);
  };
  const box: Rect = { x: 0, y: -24, w: w + 30, h: h + 24 };
  walk(plan(box.w / box.h, 58, 12), box);
  ctx.lineWidth = 1.5;
  for (const { node, r } of cells) {
    const down = (r.y + r.h / 2) / h;
    if (r.x < w * 0.12 && rand() < down * 1.1 - 0.15) continue;
    drawCell(ctx, node, r, sheet.bg, sheet.dark, sheet.stock);
  }
};
