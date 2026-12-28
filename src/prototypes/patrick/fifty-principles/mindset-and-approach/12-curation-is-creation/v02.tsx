/** @studio-id h17v5wgxjw16k1v2 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Curation is creation: Five are taken from the field and put in order. Their places stay empty.
const { R, ease, mix, range } = pen;
const picks = [3, 11, 25, 29, 36];
const draw: Drawing = t => range(40).map((i): Stroke => {
  const [x, y] = [12 + (i % 10) * 10.67, [12, 23, 67, 78][Math.floor(i / 10)]];
  const [k, to] = [ease(t), picks.indexOf(i)];
  const s = to < 0 ? 2 : mix(2, 6, k);
  return to < 0 ? [R(x - s, y - s, 4, 4), 0.7] : [R(mix(x, 20 + to * 20, k) - s, mix(y, 45, k) - s, 2 * s, 2 * s), 'fill'];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={12} draw={draw} rest={1} />;
}
