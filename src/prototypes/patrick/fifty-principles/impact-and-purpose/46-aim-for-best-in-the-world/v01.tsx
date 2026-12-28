/** @studio-id s024fk8w8xec00tm */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Aim for “best in the world, bar none”: the first drawing the site had.
const { C, L, R, curve, range } = pen;
const draw: Drawing = t => [[R(96, 46, 5, 32), 0.7], [L(8, 78, 112, 78), 0.5], ...range(5).map((i): Stroke => [curve(u => [12 + u * 86, 78 - Math.sin(u * 1.9) * (14 + i * 12.5)]), 0.4, 0.4]), [curve(u => [12 + u * 86, 78 - Math.sin(u * 1.9) * 70], t), 1.8], [C(12 + t * 86, 78 - Math.sin(t * 1.9) * 70, 3), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={46} draw={draw} />;
}
