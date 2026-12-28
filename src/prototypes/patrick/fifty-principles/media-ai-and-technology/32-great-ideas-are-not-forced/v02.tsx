/** @studio-id 5nekd4tbart0xczc */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Great ideas are not forced, they emerge: Most stay small. One comes up, and you couldn't have said which.
const { C, L, clip, ease, range, spread } = pen;
const seeds = spread(4, 17);
const draw: Drawing = t => [
  [L(8, 76, 112, 76), 1.4],
  ...range(17).map((i): Stroke => [L(12 + i * 6, 76, 12 + i * 6, 76 - (i === 11 ? 54 : 4 + seeds[i][0] * 12) * ease(clip(t, seeds[i][1] * 0.4, 1))), i === 11 ? 2 : 0.9]),
  [C(78, 76 - 54 * ease(clip(t, seeds[11][1] * 0.4, 1)), 7 * t), 'fill'],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={32} draw={draw} rest={1} />;
}
