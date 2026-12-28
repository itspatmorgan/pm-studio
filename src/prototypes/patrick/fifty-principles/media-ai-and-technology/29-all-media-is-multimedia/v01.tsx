/** @studio-id 96kgyen0vyvsch0h */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// All media is multimedia: the first drawing the site had.
const { C, L, curve, ease, mix, range } = pen;
const draw: Drawing = t => {
  const k = ease(t);
  const out = [[26, 22], [94, 22], [26, 68], [94, 68]];
  return [...out.map(([x, y]): Stroke => [L(60, 45, mix(60, x, k), mix(45, y, k)), 0.5, 0.6]), [C(60, 45, 6), 'fill'], ...(k > 0.6 ? ([[`M16 14h20v16h-20z`, 0.9], [curve(u => [82 + u * 24, 22 + Math.sin(u * 26) * 8 * Math.sin(u * Math.PI)]), 0.9], [range(4).map(i => L(16, 61 + i * 4.6, i === 3 ? 28 : 36, 61 + i * 4.6)).join(''), 0.9], ['M84 60h20v16h-20zM91 64l7 4l-7 4z', 0.9]] as Stroke[]) : [])];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={29} draw={draw} />;
}
