/** @studio-id 02rq4hmgzdgv2yfb */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Cultivate scenius: Many small ones, and the big thing they make.
const { C, ease, mix, range, spread } = pen;
const crowd = range(11).flatMap(j => range(12).map(i => [60 + (i - 5.75 + (j % 2) / 2) * 6.6, 45 + (j - 5) * 5.72])).filter(([x, y]) => Math.hypot(x - 60, y - 45) < 32);
const from = spread(9, crowd.length);
const draw: Drawing = t => crowd.map(([x, y], i): Stroke => [C(mix(8 + from[i][0] * 104, x, ease(t)), mix(8 + from[i][1] * 74, y, ease(t)), 2.2), 'fill']);

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={37} draw={draw} rest={1} />;
}
