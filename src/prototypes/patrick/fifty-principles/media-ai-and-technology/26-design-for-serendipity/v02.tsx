/** @studio-id apa9b73sdazjzt79 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Design for serendipity: You set the pegs. Where it lands is luck.
const { C, L, curve, mix, range } = pen;
const [wide, tall, rows] = [15, 13, 5];
/** The side it falls to at each peg. */
const falls = [1, 1, -1, 1, 1];
const over = falls.map((_, i) => 60 + (wide / 2) * falls.slice(0, i).reduce((a, b) => a + b, 0));
const last = over[rows - 1] + (wide / 2) * falls[rows - 1];
const [top, off] = [16, 6.6];
// Dropped on the first peg, it hops from each to the next, and drops between two posts.
const ball = (u: number): [number, number] => {
  const at = Math.min(rows, Math.floor(u * (rows + 1)));
  const v = u * (rows + 1) - at;
  if (at === 0) return [60, mix(0, top - off, v * v)];
  const next = at === rows ? last : over[at];
  const [from, to] = [top + (at - 1) * tall - off, at === rows ? 78.5 : top + at * tall - off];
  return [mix(over[at - 1], next, Math.min(1, v * (at === rows ? 1.6 : 1))), mix(from, to, v) - 14 * v * (1 - v)];
};
const draw: Drawing = t => [
  ...range(rows).flatMap(r => range(r % 2 ? 6 : 7).map((i): Stroke => [C(60 + (i - (r % 2 ? 2.5 : 3)) * wide, top + r * tall, 1.6), 'fill'])),
  [range(7).map(i => L(60 + (i - 3) * wide, 68, 60 + (i - 3) * wide, 84)).join('') + L(60 - 3 * wide, 84, 60 + 3 * wide, 84), 1],
  [curve(ball, t, 280), 1.4],
  [C(ball(t)[0], ball(t)[1], 5), 'fill'],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={26} draw={draw} rest={1} />;
}
