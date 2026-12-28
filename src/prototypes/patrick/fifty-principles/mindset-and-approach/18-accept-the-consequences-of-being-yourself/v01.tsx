/** @studio-id 3z7hp9sdmy1q5vbe */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Accept the consequences of being yourself: the first drawing the site had.
const { clip, curve, ease, range } = pen;
const draw: Drawing = t => range(13).map((i): Stroke => {
  const own = i === 6;
  return [curve(u => [10 + u * 100, 25 + i * 4.8 + (own ? 0 : -21 * ease(clip(u, 0.4, 0.75)) * t)]), own ? 2.4 : 0.6];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={18} draw={draw} />;
}
