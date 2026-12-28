/** @studio-id ev4f1qav4bgyqzr9 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Batch similar tasks: Like with like.
const { C, P, R, ease, mix, spread } = pen;
const from = spread(31, 18);
const draw: Drawing = t => from.map(([x, y], i): Stroke => {
  const [kind, row, k] = [i % 3, Math.floor(i / 3), ease(t)];
  const [p, q] = [mix(14 + x * 92, 20 + kind * 34 + (row % 2) * 12, k), mix(14 + y * 62, 32 + Math.floor(row / 2) * 13, k)];
  return [kind === 0 ? C(p, q, 4.4) : kind === 1 ? R(p - 4.2, q - 4.2, 8.4, 8.4) : P([[p, q - 4.4], [p + 5, q + 4.2], [p - 5, q + 4.2]], true), kind === 1 ? 'fill' : 1];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={24} draw={draw} rest={1} />;
}
