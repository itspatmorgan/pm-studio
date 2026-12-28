/** @studio-id ak9s9sjak8mvh1a7 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Step out before you’re ready: Off the last step, and the next one only just there.
const { C, L, clip, range } = pen;
const draw: Drawing = t => {
  const at = t * 4;
  return [
    ...range(4).map((i): Stroke => [L(12 + i * 19, 76 - i * 13, 31 + i * 19, 76 - i * 13), 3]),
    [L(88, 24, 107, 24), 0.7, clip(t, 0.75, 1)],
    [C(21.5 + at * 19, 68 - at * 13 - Math.abs(Math.sin(at * Math.PI)) * 6 - 3 * clip(at, 3, 4), 6), 'fill'],
  ];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={36} draw={draw} rest={1} />;
}
