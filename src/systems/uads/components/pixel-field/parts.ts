// A mark is a letter in braille, in pixels, and in one of the places the letter leaves empty there may be one other thing. This says
// which parts a mark has, where each goes, and what shape it is, so any mark can turn into any other. A pixel is 5 units wide.

export const WIDE = 5;

/** Each letter's dots, by their numbers in braille: 1 to 3 down the left, 4 to 6 down the right. */
export const DOTS: Record<string, string> = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356' };
export const holds = ['nothing', 'cursor', 'circle', 'quarter', 'caret', 'slash'] as const;
export type Holds = (typeof holds)[number];
export type Mark = { letter: string; /** What's in the empty place. */ held: Holds; /** The dot whose place that is. */ at: number | null };

/** His own: a P, and nothing else. */
export const PATRICK: Mark = { letter: 'p', held: 'nothing', at: null };
/** Design Studio's: a D, with a cursor in the place it leaves empty. */
export const STUDIO: Mark = { letter: 'd', held: 'cursor', at: 2 };
export const same = (a: Mark, b: Mark) => a.letter === b.letter && a.held === b.held && (a.held === 'nothing' || a.at === b.at);
export const nameOf = (mark: Mark) => (same(mark, PATRICK) ? 'Patrick Morgan' : same(mark, STUDIO) ? 'Design Studio' : mark.letter.toUpperCase());

const spot = (dot: number) => ({ col: dot > 3 ? 1 : 0, row: (dot - 1) % 3 });
const dotsOf = (letter: string) => [...DOTS[letter]].map(Number);
/** A letter from the top two rows is drawn in two, unless that leaves it no empty place. */
export const rowsOf = (letter: string) => (/[36]/.test(DOTS[letter]) || DOTS[letter].length > 3 ? 3 : 2);
/** The places a letter leaves, the lowest on the left first. */
export const empties = (letter: string) => [3, 2, 1, 6, 5, 4].filter(d => !DOTS[letter].includes(String(d)) && spot(d).row < rowsOf(letter));
/** The letter with something in it, moved to a place it has. */
export const withHeld = (letter: string, held: Holds, at: number | null = null): Mark => {
  const free = empties(letter);
  return { letter, held, at: at !== null && free.includes(at) ? at : (free[0] ?? null) };
};

/** A mark and what it's made of as part of an address, and the mark back again. */
export const markSearch = (mark: Mark, made: string) => `mark=${[mark.letter, mark.held, mark.at ?? ''].join('.')}&made=${made}`;
export function markFrom(search: URLSearchParams): Mark | null {
  const [letter = '', held = 'nothing', at] = (search.get('mark') ?? '').split('.');
  return Object.hasOwn(DOTS, letter) && holds.some(h => h === held) ? (held === 'nothing' ? { letter, held, at: null } : withHeld(letter, held as Holds, Number(at) || null)) : null;
}

type Pt = readonly [number, number];
/** An outline in pixels, from the top left corner of its place: 64 points, the same way around for every shape, so one can fold into another. */
export type Shape = readonly Pt[];
const EACH = 16;
/** Four sides, from the top right corner around by the top left. */
const four = (tr: Pt, tl: Pt, bl: Pt, br: Pt): Shape => [[tr, tl], [tl, bl], [bl, br], [br, tr]].flatMap(([a, b]) => Array.from({ length: EACH }, (_, i): Pt => [a[0] + ((b[0] - a[0]) * i) / EACH, a[1] + ((b[1] - a[1]) * i) / EACH]));
const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): Pt[] => Array.from({ length: n }, (_, i): Pt => {
  const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const PIXEL = four([1, 0], [0, 0], [0, 1], [1, 1]);
const side = (a: Pt, b: Pt) => Array.from({ length: EACH }, (_, i): Pt => [a[0] + ((b[0] - a[0]) * i) / EACH, a[1] + ((b[1] - a[1]) * i) / EACH]);
const SHAPES: Record<Exclude<Holds, 'nothing'>, Shape> = {
  // Its tip is a half unit out of its place, and its corners are all on half units.
  cursor: four([1.1, -0.1], [-0.3, 0.3], [0.4, 0.6], [0.7, 1.3]),
  circle: arc(0.5, 0.5, 0.5, -45, -405, EACH * 4),
  quarter: [...arc(0, 1, 1, -45, -90, EACH), ...side([0, 0], [0, 1]), ...side([0, 1], [1, 1]), ...arc(0, 1, 1, 0, -45, EACH)],
  caret: four([0.65, 0], [0.35, 0], [0.35, 1], [0.65, 1]),
  slash: four([1, 0], [0.6, 0], [0, 1], [0.4, 1]),
};

/** One of a mark's parts: its column and row from the middle of the mark, and its outline, or none if it's a pixel. `skin` is which of a set it wears, such
    as one of four tiles. It goes with the place, so a part keeps the one it has when his mark turns into Design Studio's. */
export type Part = { col: number; row: number; shape: Shape | null; skin: number };
const SKIN = [0, 1, 2, 3, 2, 1];

/** The cursor and the quarter face the letter, so on the right they're turned over, and at the top too. */
function heldShape(held: Exclude<Holds, 'nothing'>, letter: string, dot: number): Shape {
  const shape = SHAPES[held];
  if (held !== 'cursor' && held !== 'quarter') return shape;
  const { col, row } = spot(dot);
  const up = row > 0;
  // With a pixel where its tail would go, the cursor keeps to its own place.
  const tight = held === 'cursor' && DOTS[letter].includes(String(up ? dot + 1 : dot - 1)) && spot(up ? dot + 1 : dot - 1).col === col;
  const k = tight ? 1 / 1.4 : 1;
  return shape.map(([x, y]) => {
    const [a, b] = [1.1 - (1.1 - x) * k - (tight ? 0.1 : 0), -0.1 + (y + 0.1) * k + (tight ? 0.1 : 0)];
    return [col ? 1 - a : a, up ? b : 1 - b];
  });
}

/** A mark's parts, its pixels first. */
export function partsOf(mark: Mark): Part[] {
  const middle = (rowsOf(mark.letter) - 1) / 2;
  const at = (dot: number) => ({ col: spot(dot).col - 0.5, row: spot(dot).row - middle, skin: SKIN[dot - 1] });
  const parts: Part[] = dotsOf(mark.letter).map(dot => ({ ...at(dot), shape: null }));
  if (mark.held !== 'nothing' && mark.at !== null) parts.push({ ...at(mark.at), shape: heldShape(mark.held, mark.letter, mark.at) });
  // A letter that's all in one column, like K, stands in the middle.
  return parts.every(p => p.col < 0) ? parts.map(p => ({ ...p, col: 0 })) : parts;
}

/** Which part of one mark becomes which of another. Each goes to the nearest there is, and where there are more on one side, one splits
    in two or two become one, so nothing appears from nowhere. */
export function pair(from: readonly Part[], to: readonly Part[]): [from: number, to: number][] {
  const far = (a: Part, b: Part) => (a.col - b.col) ** 2 + (a.row - b.row) ** 2;
  const all = from.flatMap((a, i) => to.map((b, j) => ({ i, j, d: far(a, b) }))).sort((a, b) => a.d - b.d);
  const pairs: [number, number][] = [];
  const [had, got] = [new Set<number>(), new Set<number>()];
  for (const { i, j } of all) if (!had.has(i) && !got.has(j)) { had.add(i); got.add(j); pairs.push([i, j]); }
  for (const { i, j } of all) if (!had.has(i) || !got.has(j)) { had.add(i); got.add(j); pairs.push([i, j]); }
  return pairs.sort((a, b) => a[1] - b[1]);
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A part on its way from one to another. */
export function between(a: Part, b: Part, t: number): Part {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const [from, to] = [a.shape ?? PIXEL, b.shape ?? PIXEL];
  return { col: mix(a.col, b.col, t), row: mix(a.row, b.row, t), skin: b.skin, shape: a.shape || b.shape ? from.map(([x, y], i): Pt => [mix(x, to[i][0], t), mix(y, to[i][1], t)]) : null };
}

/** A part's outline, `s` wide, onto a canvas. */
export function trace(ctx: CanvasRenderingContext2D, shape: Shape, s: number, x = 0, y = 0) {
  shape.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](x + px * s, y + py * s));
  ctx.closePath();
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const TAKES = 640;
const AFTER = 70;
/** A mark that turns into whichever it's given next, from wherever it is. */
export class Turning {
  private pairs: { from: Part; to: Part; part: number }[];
  private began = -1e9;
  mark: Mark;
  constructor(mark: Mark) {
    this.mark = mark;
    this.pairs = partsOf(mark).map((p, part) => ({ from: p, to: p, part }));
  }
  /** `at` is the time now, or nothing for it to be there already. */
  turn(mark: Mark, at?: number) {
    if (same(mark, this.mark)) return;
    const [now, to] = [this.parts(at ?? 1e9), partsOf(mark)];
    this.pairs = pair(now, to).map(([i, j]) => ({ from: now[i], to: to[j], part: j }));
    this.mark = mark;
    this.began = at ?? -1e9;
  }
  /** Its parts at a moment, each with the number it has in the mark it's becoming. */
  parts(at: number): (Part & { part: number })[] {
    const past = at - this.began;
    const done = past >= TAKES + AFTER * this.pairs.length;
    const seen = new Set<number>();
    return this.pairs.filter(p => !done || (!seen.has(p.part) && seen.add(p.part))).map((p, i) => ({ ...(done ? p.to : between(p.from, p.to, ease(Math.max(0, Math.min(1, (past - i * AFTER) / TAKES))))), part: p.part }));
  }
}
