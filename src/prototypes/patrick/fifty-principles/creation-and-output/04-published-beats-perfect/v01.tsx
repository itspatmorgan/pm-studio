/** @studio-id 7pf4ca92540kvq29 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Published beats perfect: the first drawing the site had.
const { L, R, TAU, curve, ease, mix, range } = pen;
const draw: Drawing = t => [
  [R(14, 18, 44, 54), 0.6],
  [curve(u => [mix(36, 88, ease(t)) + Math.cos(-1.2 + u * TAU * 0.9) * 14, 45 + Math.sin(-1.2 + u * TAU * 0.9) * 14]), 2],
  ...range(5).map((i): Stroke => [L(mix(36, 62, t) - 4, 37 + i * 4, mix(36, 70, t) - 2, 37 + i * 4), 0.5, t * 0.7]),
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={4} draw={draw} />;
}
