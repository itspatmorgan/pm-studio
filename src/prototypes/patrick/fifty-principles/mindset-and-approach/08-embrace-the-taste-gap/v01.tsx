/** @studio-id ehxe3cngqze9yr1v */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Embrace the taste gap: the first drawing the site had.
const { P, curve, range } = pen;
const draw: Drawing = t => {
  const taste = (u: number): [number, number] => [10 + u * 100, 40 - u * 24];
  const hand = (u: number): [number, number] => [10 + u * 100, 80 - 62 * u ** 2.2];
  return [...range(t * 34).map((i): Stroke => [P([taste(i / 34), hand(i / 34)]), 0.5, 0.7]), [curve(taste), 1], [curve(hand, t), 1.8]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={8} draw={draw} />;
}
