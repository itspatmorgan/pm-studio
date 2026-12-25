import { random } from './divide';

// Divides a rectangle among cells so that each gets its share of the area and a shape that suits what it holds. It makes
// many random divisions, each a tree of straight cuts, scores them all, and keeps the best: every seed is a new composition.

export type Rect = { x: number; y: number; w: number; h: number };
/** What a cell needs: its share of the area, the shape it would like (width over height), and how much the shape matters. */
export type Want = { weight: number; shape: number; care?: number; least?: [number, number] };
export type Cut = { wide: boolean; a: Tree; b: Tree };
export type Tree = string | Cut;
type Weigh = (id: string) => number;

export const ids = (tree: Tree): string[] => (typeof tree === 'string' ? [tree] : [...ids(tree.a), ...ids(tree.b)]);

/** Cuts a rectangle by a tree. `share` can move a cut away from where the weights put it. */
export function cut(tree: Tree, r: Rect, weigh: Weigh, place: (id: string, r: Rect) => void, share: (f: number, node: Cut, depth: number) => number = f => f, depth = 0): void {
  if (typeof tree === 'string') return place(tree, r);
  const total = (t: Tree): number => (typeof t === 'string' ? weigh(t) : total(t.a) + total(t.b));
  const a = total(tree.a);
  const f = share(a / (a + total(tree.b) || 1), tree, depth);
  if (tree.wide) {
    cut(tree.a, { ...r, w: r.w * f }, weigh, place, share, depth + 1);
    cut(tree.b, { ...r, x: r.x + r.w * f, w: r.w * (1 - f) }, weigh, place, share, depth + 1);
  } else {
    cut(tree.a, { ...r, h: r.h * f }, weigh, place, share, depth + 1);
    cut(tree.b, { ...r, y: r.y + r.h * f, h: r.h * (1 - f) }, weigh, place, share, depth + 1);
  }
}

function grow(list: string[], rand: () => number): Tree {
  if (list.length === 1) return list[0];
  const at = list.length < 4 ? 1 + Math.floor(rand() * (list.length - 1)) : Math.round(list.length * (0.25 + rand() * 0.5)) || 1;
  return { wide: rand() > 0.5, a: grow(list.slice(0, at), rand), b: grow(list.slice(at), rand) };
}

const shuffle = (list: string[], rand: () => number) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** How far a cell's shape is from the one it wants. */
export function misfit(r: Rect, want: Want) {
  let bad = Math.log(r.w / r.h / want.shape) ** 2 * (want.care ?? 1);
  if (want.least) bad += Math.max(0, want.least[0] / r.w - 1) * 12 + Math.max(0, want.least[1] / r.h - 1) * 12;
  return bad;
}

/** The best of `tries` divisions of a rectangle, or of several at once when one division has to serve them all. */
export function compose(wants: Record<string, Want>, views: { r: Rect; weigh: Weigh }[], rand: () => number, tries: number, extra: (placed: Record<string, Rect>) => number = () => 0): { tree: Tree; score: number } {
  const list = Object.keys(wants);
  let best: { tree: Tree; score: number } = { tree: grow(list, rand), score: Infinity };
  for (let i = 0; i < tries; i++) {
    const tree = grow(shuffle(list, rand), rand);
    let score = 0;
    for (const { r, weigh } of views) {
      const placed: Record<string, Rect> = {};
      cut(tree, r, weigh, (id, at) => {
        if (weigh(id) <= 0) return;
        placed[id] = at;
        score += misfit(at, wants[id]);
      });
      score += extra(placed);
      if (score > best.score) break;
    }
    if (score < best.score) best = { tree, score };
  }
  return best;
}

export { random };
