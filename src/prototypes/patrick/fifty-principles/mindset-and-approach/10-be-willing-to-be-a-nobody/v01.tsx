/** @studio-id 3e35xkj9gca79h4s */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be willing to be a nobody: the first drawing the site had.
const { C, ease, mix, range } = pen;
const draw: Drawing = t => [...range(40).filter(i => i !== 22).map((i): Stroke => [C(12 + (i % 8) * 8, 18 + Math.floor(i / 8) * 13, 2.8), 'fill']), [C(mix(60, 104, ease(t)), mix(44, 45, t), 2.8), 1]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={10} draw={draw} />;
}
