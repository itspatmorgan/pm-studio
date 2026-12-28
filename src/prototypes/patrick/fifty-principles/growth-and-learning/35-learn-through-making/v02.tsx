/** @studio-id 4t3szcyccxf2ydw2 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Learn through making: What's read fades. What's made stays.
const { R, range } = pen;
const draw: Drawing = t => range(6).flatMap((i): Stroke[] => (t * 6 > i - 0.01 ? [[R(10 + i * 17.2, 28, 14, 14), 'fill', [1, 0.6, 0.36, 0.2, 0.1, 0.05][i]], [R(10 + i * 17.2, 48, 14, 14), 'fill']] : []));

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={35} draw={draw} rest={1} />;
}
