/** @studio-id 8z16xjpfajzm4b5t */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Great ideas are not forced, they emerge: the first drawing the site had.
const { C, L, clip, ease, range, spread } = pen;
const many = spread(4, 70);
const draw: Drawing = t => [[L(8, 64, 112, 64), 1.2], ...range(17).map((i): Stroke => {
  const tall = (i === 11 ? 48 : 4 + many[i][0] * 15) * ease(clip(t, many[i][1] * 0.4, 1));
  return [`${L(12 + i * 6, 64, 12 + i * 6, 64 - tall)}${C(12 + i * 6, 64 - tall, i === 11 ? 4.4 * t : 0)}`, i === 11 ? 1.8 : 0.8];
}), ...range(17).map((i): Stroke => [C(12 + i * 6, 69 + many[i][2] * 11, 1.1), 'fill', 0.6])];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={32} draw={draw} />;
}
