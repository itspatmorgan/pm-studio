/** @studio-id bjw4rkhtrdwj7473 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Accept the consequences of being yourself: Everyone else turns. You keep going.
const { clip, curve, ease, range } = pen;
const draw: Drawing = t => range(10).map((i): Stroke => {
  const own = i === 9;
  return [curve(u => [10 + u * 100, 32 + i * 5 - (own ? 0 : 24 * ease(clip(u, 0.38, 0.78)) * ease(t))]), own ? 3 : 0.7];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={18} draw={draw} rest={1} />;
}
