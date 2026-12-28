/** @studio-id 55mk76fv3fe5hb7r */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be prolific. Quantity is the path to quality: the first drawing the site had.
const { C, TAU, curve, range, spread } = pen;
const many = spread(4, 70);
const draw: Drawing = t => [
  ...range(Math.round(t * 69) + 1).map((i): Stroke => {
    const [x, y] = [9 + (i % 10) * 11.4, 11 + Math.floor(i / 10) * 11.4];
    const off = (1 - i / 69) * 2.6;
    return [curve(u => { const r = 4.2 + off * (0.5 * Math.sin(u * TAU * 2 + many[i][0] * 9) + 0.3 * Math.sin(u * TAU * 3 + many[i][1] * 9)); return [x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r]; }, 1 - off * 0.05, 32), 0.6, 0.75];
  }),
  [t > 0.98 ? C(9 + 9 * 11.4, 11 + 6 * 11.4, 4.4) : '', 'fill'],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={1} draw={draw} />;
}
