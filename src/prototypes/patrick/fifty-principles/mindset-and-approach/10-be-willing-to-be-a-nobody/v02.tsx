/** @studio-id c52yzqe1q5deyed8 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be willing to be a nobody: One leaves the crowd, and has nothing yet.
const { C, ease, mix, range } = pen;
const draw: Drawing = t => [...range(30).filter(i => i !== 17).map((i): Stroke => [C(14 + (i % 6) * 11, 23 + Math.floor(i / 6) * 11, 3.6), 'fill']), [C(mix(69, 106, ease(t)), 45, 3.6), 1.1]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={10} draw={draw} rest={1} />;
}
