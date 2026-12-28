/** @studio-id ry342dek61xht33w */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Have faith and act on it: Nothing, nothing, nothing, and then.
const { C, clip, ease, range } = pen;
const draw: Drawing = t => [...range(8).map((i): Stroke => [C(11 + i * 10.4, 45, 3.5), 0.9, t * 9 >= i ? 1 : 0.2]), [C(103, 45, 9.5 * ease(clip(t, 0.8, 1))), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={48} draw={draw} rest={1} />;
}
