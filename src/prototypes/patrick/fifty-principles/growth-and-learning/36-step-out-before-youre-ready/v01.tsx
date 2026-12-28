/** @studio-id apgjrry6fapmxxy9 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Step out before you’re ready: the first drawing the site had.
const { C, L, clip, range } = pen;
const draw: Drawing = t => {
  const at = t * 6;
  return [...range(7).map((i): Stroke => [L(12 + i * 14, 74 - i * 9, 26 + i * 14, 74 - i * 9), 1.6, clip(at - i + 1)]), [C(19 + at * 14, 69 - at * 9 - Math.abs(Math.sin(at * Math.PI)) * 5, 3.8), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={36} draw={draw} />;
}
