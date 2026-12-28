/** @studio-id 4ryg7aa6f7phsstr */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Use constraints as fuel: the first drawing the site had.
const { P, R, range } = pen;
const draw: Drawing = t => {
  const fold = (v: number, w: number) => w - Math.abs((v % (2 * w)) - w);
  return [[R(26, 11, 68, 68), 1.6], [P(range(t * 1500 + 1).map(i => [26 + fold(i * 1.0 + 9, 68), 11 + fold(i * 0.73 + 31, 68)])), 0.5]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={23} draw={draw} />;
}
