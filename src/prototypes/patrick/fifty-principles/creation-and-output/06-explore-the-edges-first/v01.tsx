/** @studio-id zcy24vy40dw8a9z7 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Explore the edges first: the first drawing the site had.
const { C, L, curve, ease, mix } = pen;
const draw: Drawing = t => {
  const at = mix(44, 66, ease(t));
  const bell = (u: number): [number, number] => [8 + u * 104, 70 - 46 * Math.exp(-(((8 + u * 104 - at) / mix(9, 20, t)) ** 2))];
  return [[L(8, 70, 112, 70), 0.5], [curve(bell), 1.2], [L(at, 70, at, 18), 0.5], [C(mix(30, 13, t), 70, 2.6), 'fill'], [C(mix(58, 107, t), 70, 2.6), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={6} draw={draw} />;
}
