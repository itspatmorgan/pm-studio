/** @studio-id 8k681xg1f79ch42p */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Learn through making: the first drawing the site had.
const { L, curve } = pen;
const draw: Drawing = t => [[L(10, 78, 110, 78), 0.5], [curve(u => [10 + u * 100, 76 - 58 * Math.exp(-u * 4)], t), 0.8], [curve(u => [10 + u * 100, 76 - 58 * Math.min(1, 0.68 + 0.32 * Math.exp(-u * 3))], t), 2.2]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={35} draw={draw} />;
}
