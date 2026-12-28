/** @studio-id 4r7rmx47zwzjaf6f */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Surround yourself with symbols: Each thing you keep has a piece of you in it.
const { C, P, R, TAU, ease, mix, poly, range } = pen;
const draw: Drawing = t => [[C(60, 45, 6), 'fill'], ...range(6).flatMap((i): Stroke[] => {
  const g = -Math.PI / 2 + (i / 6) * TAU;
  const [x, y, k] = [60 + Math.cos(g) * 30, 45 + Math.sin(g) * 30, ease(t)];
  return [
    [[C(x, y, 7.4), R(x - 6.6, y - 6.6, 13.2, 13.2), P([[x, y - 9], [x + 8.6, y + 6], [x - 8.6, y + 6]], true), poly(x, y, 8.8, 4), poly(x, y, 8, 6), poly(x, y, 8.2, 5, -Math.PI / 2)][i], 1],
    [C(mix(60, x, k), mix(45, y, k), 2.5), 'fill'],
  ];
})];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={41} draw={draw} rest={1} />;
}
