/** @studio-id c44eej4kdgzc2f9t */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Build once, scale infinitely: the first drawing the site had.
const { R, range } = pen;
const draw: Drawing = t => range(8).flatMap(i => {
  const s = 40 * 0.72 ** i;
  const x = 8 + (40 * (1 - 0.72 ** i)) / 0.28 * 0.76;
  const k = Math.min(2 ** i, 24);
  const tall = 70 / k;
  return t * 8 >= i ? range(k).map((j): Stroke => [R(x, 10 + j * tall + tall * 0.08, s * 0.66, tall * 0.84), i ? 0.5 : 'fill']) : [];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={31} draw={draw} />;
}
