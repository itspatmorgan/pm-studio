/** @studio-id 7p0w9487s9vfa44p */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be a skill surfer: the first drawing the site had.
const { C, P, curve, range } = pen;
const draw: Drawing = t => {
  const f = (u: number, p: number): [number, number] => [6 + u * 108, 56 - 30 * Math.exp(-(((u - p) / 0.17) ** 2)) + Math.sin(u * 20) * 1.2];
  const p = 0.2 + t * 0.56;
  const at = f(p + 0.075, p);
  return [...range(7).map((i): Stroke => [curve(u => [f(u, p)[0], f(u, p - i * 0.016)[1] + i * 4.2]), i ? 0.5 : 1.4]), [P([[at[0] - 7, at[1] - 5], [at[0] + 6, at[1] + 4]]), 2.2], [C(at[0] + 1.5, at[1] - 7, 3), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={33} draw={draw} />;
}
