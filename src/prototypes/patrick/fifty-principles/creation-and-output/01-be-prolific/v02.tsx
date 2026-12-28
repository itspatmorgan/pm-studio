/** @studio-id g0scsx4jm2adjpc3 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be prolific. Quantity is the path to quality: Closed loops, a little rounder each time, until one is right.
const { C, TAU, curve, range, spread } = pen;
const wobble = spread(4, 48);
const loop = (x: number, y: number, r: number, a: number, b: number, off: number) => curve(u => {
  const q = r * (1 + off * (0.5 * Math.sin(u * TAU * 2 + a * 9) + 0.35 * Math.sin(u * TAU * 3 + b * 9)));
  return [x + Math.cos(u * TAU) * q, y + Math.sin(u * TAU) * q];
}) + 'z';
const draw: Drawing = t => range(t * 47 + 1).map((i): Stroke => {
  const [x, y] = [11 + (i % 8) * 14, 10 + Math.floor(i / 8) * 14];
  return i === 47 ? [C(x, y, 5.2), 'fill'] : [loop(x, y, 4.8, wobble[i][0], wobble[i][1], 0.62 * (1 - i / 47)), 0.8];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={1} draw={draw} rest={1} />;
}
