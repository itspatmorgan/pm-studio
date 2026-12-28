/** @studio-id j0f80sjhfwcx9k9r */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Design for serendipity: the first drawing the site had.
const { C, L, spread } = pen;
const sky = spread(12, 34);
const draw: Drawing = t => [...sky.flatMap(([x, y], i) => sky.slice(i + 1).map(([p, q]): Stroke => [Math.hypot((x - p) * 104, (y - q) * 74) < t * 25 ? L(8 + x * 104, 8 + y * 74, 8 + p * 104, 8 + q * 74) : '', 0.5])), ...sky.map(([x, y, s]): Stroke => [C(8 + x * 104, 8 + y * 74, 1 + s * 1.6), 'fill'])];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={26} draw={draw} />;
}
