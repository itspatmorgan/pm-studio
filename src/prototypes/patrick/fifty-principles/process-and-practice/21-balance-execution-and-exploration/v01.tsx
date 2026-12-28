/** @studio-id vdxvxraaaw2nrbnd */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Balance execution and exploration: the first drawing the site had.
const { C, L, curve } = pen;
const draw: Drawing = t => [[L(10, 72, 10 + 100 * t, 72), 2], [curve(u => [10 + u * 100 + Math.sin(u * 21) * 9, 38 + Math.sin(u * 13) * 15 + Math.cos(u * 30) * 8], t, 240), 0.8], [C(10, 72, 2), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={21} draw={draw} />;
}
