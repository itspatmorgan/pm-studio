import { random } from '../dividing-field';

// A feather, and the pair of wings a lot of them make. Every drawing with feathers in it uses these.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Kind = 'blank' | 'barbs' | 'half' | 'stock';
/** `u` is its place along the wing, from the shoulder to the hand. Lengths are in wing lengths. */
export type Feather = { side: 1 | -1; u: number; off: number; length: number; width: number; kind: Kind; turn: number; row: number; nth: number; line: Path2D; barbs: Path2D; dx: number; dy: number; da: number; vx: number; vy: number; va: number };

/** Along the wing's bones, from the shoulder by the elbow and the wrist to the hand. */
const JOINTS = [[0.05, 0], [0.25, -0.13], [0.5, -0.2], [0.68, -0.13]] as const;
export function bone(u: number): [number, number] {
  const t = clamp(u) * 3;
  const i = Math.min(2, Math.floor(t));
  const f = t - i;
  const p = (n: number) => JOINTS[Math.max(0, Math.min(3, n))];
  const at = (c: 0 | 1) => {
    const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]];
    return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f);
  };
  return [at(0), at(1)];
}
/** Which way a feather points there: down at the shoulder, and fanned out to nearly level at the hand. */
const fan = (u: number) => mix(1.72, 0.06, u ** 1.5);

/** How wide the vane is along the shaft: bare at the quill, then full, then round at the tip. */
const vane = (t: number) => (t < 0.08 ? 0 : clamp((t - 0.08) / 0.3) ** 0.6 * Math.sqrt(Math.max(0, 1 - clamp((t - 0.7) / 0.3) ** 2.4)));

/** Draws a feather's outline and barbs, for a wing this long. After this it's only moved. */
export function drawn(f: Feather, size: number) {
  const len = f.length * size;
  const wide = f.width * size;
  const [lead, trail] = [-0.36 * wide, 0.64 * wide];
  const edge = (t: number, side: number): [number, number] => [t * len, vane(t) * side];
  f.line = new Path2D();
  f.line.moveTo(0.08 * len, 0);
  for (let i = 0; i <= 26; i++) f.line.lineTo(...edge(0.08 + (0.92 * i) / 26, lead));
  for (let i = 26; i >= 0; i--) f.line.lineTo(...edge(0.08 + (0.92 * i) / 26, trail));
  f.line.closePath();
  f.barbs = new Path2D();
  f.barbs.moveTo(0, 0);
  f.barbs.lineTo(len * 0.985, 0);
  if (f.kind === 'blank' || f.kind === 'stock') return;
  const gap = Math.max(3.2, Math.min(5, len / 34));
  for (let x = 0.1 * len; x < len * 0.94; x += gap) {
    for (const side of f.kind === 'half' ? [trail] : [lead, trail]) {
      // Barbs lean toward the tip, so each ends on the edge a little further along than it starts.
      const t = Math.min(0.995, x / len + Math.abs(side) / len * 0.75);
      f.barbs.moveTo(x, 0);
      f.barbs.lineTo(...edge(t, side));
    }
  }
}

/** One barb with the bit of the vane it holds. `u` is how far along the shaft it's from, and `mid` what it turns about. */
export type Barb = { u: number; mid: [number, number]; vane: Path2D; edge: Path2D; line: Path2D };
/** The same feather as `drawn` makes, in its barbs, for when it comes apart. */
export function barbsOf(f: Feather, size: number): Barb[] {
  const [len, wide] = [f.length * size, f.width * size];
  const gap = Math.max(3.2, Math.min(5, len / 34));
  const n = Math.floor((len * 0.84) / gap);
  return [-0.36 * wide, 0.64 * wide].flatMap(side =>
    Array.from({ length: n + 1 }, (_, i) => {
      const root = (k: number) => Math.min(0.985, k < 0 ? 0.08 : 0.1 + (k * gap) / len);
      const end = (k: number) => (k < 0 ? 0.08 : k >= n ? 1 : Math.min(1, root(k) + (Math.abs(side) / len) * 0.75));
      const [a, b] = [i - 1, i];
      const out = [0, 1 / 3, 2 / 3, 1].map((k): [number, number] => {
        const t = mix(end(a), end(b), k);
        return [t * len, vane(t) * side];
      });
      const [whole, edge, line] = [new Path2D(), new Path2D(), new Path2D()];
      whole.moveTo(root(a) * len, 0);
      out.forEach((p, k) => {
        whole.lineTo(...p);
        if (k) edge.lineTo(...p);
        else edge.moveTo(...p);
      });
      whole.lineTo(root(b) * len, 0);
      whole.closePath();
      if (i < n) {
        line.moveTo(root(b) * len, 0);
        line.lineTo(...out[3]);
      }
      return { u: root(b), mid: [(root(b) * len + out[2][0]) / 2, out[2][1] / 2], vane: whole, edge, line };
    }),
  );
}

/** A pair of wings, back to front. `few` is for a small pair, or a small screen. */
export function make(few: boolean): Feather[] {
  const rand = random(12);
  const feathers: Feather[] = [];
  // From the back of the wing to the front: the long feathers of the hand, those of the arm, then three rows of coverts over both.
  const rows: { n: number; from: number; to: number; length: (u: number) => number; width: number; off: number; kinds: Kind[] }[] = [
    { n: few ? 8 : 10, from: 0.7, to: 1, length: u => mix(0.46, 0.56, Math.sin(((u - 0.7) / 0.3) * Math.PI * 0.75)), width: 0.07, off: 0, kinds: ['barbs', 'barbs', 'half', 'blank'] },
    { n: few ? 9 : 14, from: 0.02, to: 0.68, length: u => mix(0.3, 0.44, u / 0.68), width: 0.075, off: 0, kinds: ['barbs', 'half', 'stock', 'barbs', 'blank', 'barbs', 'half'] },
    { n: few ? 11 : 17, from: 0.01, to: 1, length: u => mix(0.2, 0.25, Math.sin(u * Math.PI)), width: 0.062, off: 0, kinds: ['blank', 'half', 'barbs', 'blank', 'stock', 'half'] },
    { n: few ? 12 : 18, from: 0.02, to: 0.98, length: () => 0.135, width: 0.05, off: -0.008, kinds: ['stock', 'blank', 'half', 'blank', 'blank'] },
    { n: few ? 12 : 18, from: 0.03, to: 0.95, length: () => 0.078, width: 0.042, off: -0.016, kinds: ['blank', 'blank', 'stock', 'blank'] },
  ];
  for (const side of [1, -1] as const)
    rows.forEach((row, r) => {
      for (let i = 0; i < row.n; i++) {
        const u = mix(row.from, row.to, i / (row.n - 1));
        // Dealt out in turn, and from another place in each row, so no kind gathers in one spot.
        const kind = row.kinds[(i + r * 2 + (side < 0 ? 1 : 0)) % row.kinds.length];
        feathers.push({ side, u, off: row.off, length: row.length(u) * mix(0.97, 1.03, rand()), width: row.width, kind, turn: (rand() - 0.5) * 0.05, row: r, nth: 0, line: new Path2D(), barbs: new Path2D(), dx: 0, dy: 0, da: 0, vx: 0, vy: 0, va: 0 });
      }
    });
  [...feathers].sort((a, b) => a.length - b.length).forEach((f, i) => (f.nth = i / (feathers.length - 1)));
  return feathers.sort((a, b) => a.row - b.row);
}

/** One feather that isn't on a wing. */
export function loose(length: number, width: number, kind: Kind): Feather {
  return { side: 1, u: 0, off: 0, length, width, kind, turn: 0, row: 0, nth: 0, line: new Path2D(), barbs: new Path2D(), dx: 0, dy: 0, da: 0, vx: 0, vy: 0, va: 0 };
}

/** Where a feather is on the wing, from between the shoulders. `beat` is how far the wing is swung at each place along it. */
export function pose(f: Feather, size: number, beat: (u: number) => number) {
  // The wing bends as it beats: the hand follows the shoulder, and the tips follow the hand.
  const swing = beat(f.u) * (0.35 + 0.75 * f.u);
  const [bx, by] = bone(f.u);
  const [c, s] = [Math.cos(swing), Math.sin(swing)];
  const x = bx * size;
  const y = (by + f.off) * size;
  const a = fan(f.u) + f.turn + beat(f.u + 0.5) * (0.35 + 0.8 * f.u);
  return { x: (x * c - y * s) * f.side, y: x * s + y * c, a: f.side < 0 ? Math.PI - a : a };
}

/** Puts a feather down where the canvas is set to, in the theme's line and fills. */
export function lay(ctx: CanvasRenderingContext2D, f: Feather, c: { bg: string; ink: string; stock: string }, dark: boolean) {
  ctx.fillStyle = f.kind === 'stock' ? c.stock : c.bg;
  ctx.fill(f.line);
  ctx.lineWidth = 0.6;
  // At night sand is the light and the line around it is the dark.
  ctx.globalAlpha = f.kind === 'stock' && dark ? 1 : 0.75;
  ctx.strokeStyle = f.kind === 'stock' && dark ? c.bg : c.ink;
  ctx.stroke(f.barbs);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  ctx.stroke(f.line);
  ctx.strokeStyle = c.ink;
}
