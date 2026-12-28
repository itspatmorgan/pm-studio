/** @studio-id 12re6154zahmkqpx */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Commit to the bit: the first drawing the site had.
const { P, R, mix } = pen;
const draw: Drawing = t => [[R(10, 10, 100, 70), 0.6], [P([[10, 80], [mix(10, 110, t), mix(80, 10, t)]]), mix(1, 13, t)]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={20} draw={draw} />;
}
