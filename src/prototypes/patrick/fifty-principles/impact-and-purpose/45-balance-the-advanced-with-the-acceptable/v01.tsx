/** @studio-id 6y20a58bjfzhh4w4 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Balance the advanced with the acceptable: the first drawing the site had.
const { P, TAU, mix, range } = pen;
const draw: Drawing = t => range(7).map((i): Stroke => {
  const on = Math.round(t * 4) === i;
  const r = 6.4 * (on ? 1.35 : 1);
  return [P(range(72).map(k => {
    const g = (k / 72) * TAU;
    const square = r / Math.max(Math.abs(Math.cos(g)), Math.abs(Math.sin(g)));
    return [15 + i * 15 + Math.cos(g) * mix(square * 0.9, r * (1 + 0.42 * Math.sin(g * 5 + i)), i / 6), 45 + Math.sin(g) * mix(square * 0.9, r * (1 + 0.42 * Math.sin(g * 5 + i)), i / 6)];
  }), true), on ? 'fill' : 0.8];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={45} draw={draw} />;
}
