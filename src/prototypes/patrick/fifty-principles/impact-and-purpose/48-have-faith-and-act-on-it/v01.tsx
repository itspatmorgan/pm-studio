/** @studio-id 3xxcyzb5qvskp808 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Have faith and act on it: the first drawing the site had.
const { C, P, TAU, clip, mix, range } = pen;
const draw: Drawing = t => [...range(9).map((i): Stroke => [C(11 + i * 9.4, 45, 2.8), 0.7, t * 9 >= i ? 1 : 0.2]), [C(99, 45, 4.4 * clip(t, 0.88, 1)), 'fill'], ...range(12).map((i): Stroke => [P([[99 + Math.cos((i / 12) * TAU) * 7, 45 + Math.sin((i / 12) * TAU) * 7], [99 + Math.cos((i / 12) * TAU) * mix(7, 14, clip(t, 0.9, 1)), 45 + Math.sin((i / 12) * TAU) * mix(7, 14, clip(t, 0.9, 1))]]), 0.9, clip(t, 0.9, 0.94)])];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={48} draw={draw} />;
}
