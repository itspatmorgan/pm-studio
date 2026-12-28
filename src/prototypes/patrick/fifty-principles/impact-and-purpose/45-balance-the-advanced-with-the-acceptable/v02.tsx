/** @studio-id ftwch34xxmh6am99 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Balance the advanced with the acceptable: Three corners you know, and one you don't.
const { R, ease, n } = pen;
const draw: Drawing = t => {
  const r = 46 * ease(t);
  return [[R(31, 16, 58, 58), 0.8], [`M31 74V16H${n(89 - r)}${r ? `A${n(r)} ${n(r)} 0 0 1 89 ${n(16 + r)}` : ''}V74z`, 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={45} draw={draw} rest={1} />;
}
