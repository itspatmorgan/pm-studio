/** @studio-id v7r3qh9cwwnztt4v */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Ideas need air to breathe: the first drawing the site had.
const { C, clip, curve, mix, range } = pen;
const draw: Drawing = t => [
  [curve(u => [32 + Math.cos(-0.5 + u * 5.5) * 17, 58 + Math.sin(-0.5 + u * 5.5) * 17]), 1.1],
  ...range(7).map((i): Stroke => {
    const k = clip(t * 1.5 - i * 0.1);
    return [C(mix(32, 48 + i * 10, k), mix(58, 47 - i * 5.4, k), mix(1, 2 + i * 1.5, k)), i === 6 ? 'fill' : 0.7];
  }),
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={5} draw={draw} />;
}
