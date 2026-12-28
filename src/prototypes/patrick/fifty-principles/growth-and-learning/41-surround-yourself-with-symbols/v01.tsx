/** @studio-id ky8j0e7aheb068nj */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Surround yourself with symbols: the first drawing the site had.
const { C, L, R, TAU, poly, range } = pen;
const draw: Drawing = t => {
  const turn = t * 1.4 - 1.4;
  const on = (i: number) => [60 + Math.cos(turn + (i / 8) * TAU) * 32, 45 + Math.sin(turn + (i / 8) * TAU) * 32];
  return [[C(60, 45, 32), 0.4, 0.5], [C(60, 45, 5), 'fill'], ...range(8).map((i): Stroke => {
    const [x, y] = on(i);
    return [[C(x, y, 5), R(x - 4.4, y - 4.4, 8.8, 8.8), poly(x, y, 6, 3, -1.57), poly(x, y, 5.6, 6), `${C(x, y, 5)}${C(x, y, 2)}`, poly(x, y, 6, 4), `${L(x - 5, y, x + 5, y)}${L(x, y - 5, x, y + 5)}`, poly(x, y, 5.6, 5, -1.57)][i], 1.1];
  })];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={41} draw={draw} />;
}
