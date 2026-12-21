// The feather the cells make: a shaft, and on each side of it barbs that lean toward the tip, one to a cell.

export type Point = [number, number];
/** Root, the bend, and the edge of the vane, then back. The same eight points as a cell's corners and the middles of its sides. */
export type Barb = { u: number; side: 1 | -1; at: Point; angle: number; points: Point[]; root: Point };
export type Vane = { shaft: (u: number) => Point; barbs: Barb[] };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where the vane starts. Below it the shaft is bare. */
const BARE = 0.15;
const spread = (v: number) => clamp(v / 0.26) ** 0.65 * Math.sqrt(Math.max(0, 1 - clamp((v - 0.58) / 0.42) ** 2.3));

export function vane(from: Point, bend: Point, to: Point, wide: number, each: number): Vane {
  const shaft = (u: number): Point => [0, 1].map(c => (1 - u) ** 2 * from[c] + 2 * u * (1 - u) * bend[c] + u * u * to[c]) as Point;
  const heading = (u: number) => Math.atan2(...([1, 0].map(c => 2 * (1 - u) * (bend[c] - from[c]) + 2 * u * (to[c] - bend[c])) as Point));
  const barbs: Barb[] = [];
  for (const side of [-1, 1] as const)
    for (let i = 0; i < each; i++) {
      const line = (n: number) => {
        const v = n / each;
        // Each ends further along than it starts, by less and less, so both sides close on one point.
        const ends = v + 0.15 * (1 - v) ** 0.7;
        const off = (t: number, far: number): Point => {
          const u = mix(BARE, 1, t);
          const [x, y] = shaft(u);
          const a = heading(u) + (side * Math.PI) / 2;
          return [x + Math.cos(a) * far, y + Math.sin(a) * far];
        };
        const far = spread(ends) * wide * (side < 0 ? 0.82 : 1);
        // Out from the shaft, then curving on toward the tip.
        return { root: off(v, 0), mid: off(mix(v, ends, 0.36), far * 0.56), edge: off(ends, far) };
      };
      // A little paper between one and the next, as there is between cells.
      const [a, b] = side > 0 ? [line(i + 0.93), line(i + 0.07)] : [line(i + 0.07), line(i + 0.93)];
      const angle = Math.atan2(a.edge[1] + b.edge[1] - a.root[1] - b.root[1], a.edge[0] + b.edge[0] - a.root[0] - b.root[0]);
      const half = (p: Point, q: Point): Point => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const all = [a.root, a.mid, a.edge, half(a.edge, b.edge), b.edge, b.mid, b.root, half(a.root, b.root)];
      const at: Point = [(a.root[0] + a.edge[0] + b.root[0] + b.edge[0]) / 4, (a.root[1] + a.edge[1] + b.root[1] + b.edge[1]) / 4];
      const [c, s] = [Math.cos(-angle), Math.sin(-angle)];
      const points = all.map(([x, y]): Point => [(x - at[0]) * c - (y - at[1]) * s, (x - at[0]) * s + (y - at[1]) * c]);
      barbs.push({ u: mix(BARE, 1, (i + 0.5) / each), side, at, angle, points, root: points[7] });
    }
  return { shaft, barbs };
}

/** A cell's outline as the same eight points, about its middle. */
export const square = (w: number, h: number): Point[] => [[-w / 2, -h / 2], [0, -h / 2], [w / 2, -h / 2], [w / 2, 0], [w / 2, h / 2], [0, h / 2], [-w / 2, h / 2], [-w / 2, 0]];
