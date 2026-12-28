/** @studio-id 5p5g6w2hm1c2ghhj */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Batch similar tasks: the first drawing the site had.
const { C, R, ease, mix, poly, spread } = pen;
const bits = spread(31, 18);
const draw: Drawing = t => bits.map(([x, y], i): Stroke => {
  const kind = i % 3;
  const row = Math.floor(i / 3);
  const k = ease(t);
  const [p, q] = [mix(14 + x * 92, 24 + kind * 32 + (row % 2) * 10, k), mix(12 + y * 66, 30 + Math.floor(row / 2) * 13, k)];
  return [kind === 0 ? C(p, q, 4) : kind === 1 ? R(p - 3.6, q - 3.6, 7.2, 7.2) : poly(p, q, 4.6, 3, -Math.PI / 2), kind === 1 ? 'fill' : 0.9];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={24} draw={draw} />;
}
