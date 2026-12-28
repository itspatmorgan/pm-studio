/** @studio-id avf6tze47savpxbe */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Embrace the taste gap: What you can see, what you can make, and the gap closing between them.
const { P, curve, range } = pen;
const taste = (u: number): [number, number] => [10 + u * 100, 32 - u * 18];
const hand = (u: number): [number, number] => [10 + u * 100, 78 - 54 * u ** 2];
const draw: Drawing = t => [...range(20 * t + 1).map((i): Stroke => [P([taste(i / 20), hand(i / 20)]), 0.5]), [curve(taste), 0.9], [curve(hand, t), 2.4]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={8} draw={draw} rest={1} />;
}
