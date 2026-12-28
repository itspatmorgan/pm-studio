/** @studio-id 5wvtv0ysyqhtxpzm */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Train your creativity like an athlete: Push, peak, rest, and each round starts a little higher.
const { C, TAU, clip, curve, range } = pen;
const f = (u: number): [number, number] => [10 + u * 100, 70 - u * 32 - 13 * (1 - Math.cos(u * TAU * 3)) + 0.5];
const draw: Drawing = t => [[curve(f, t, 180), 2], ...range(3).map((i): Stroke => [C(f((i + 0.5) / 3)[0], f((i + 0.5) / 3)[1], 4 * clip(t, (i + 0.5) / 3 - 0.02, (i + 0.5) / 3 + 0.06)), 'fill'])];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={7} draw={draw} rest={1} />;
}
