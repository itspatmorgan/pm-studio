/** @studio-id n30qq5bw6yenyrsc */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be radically pragmatic: the first drawing the site had.
const { C, L, curve, ease } = pen;
const draw: Drawing = t => {
  const f = (u: number): [number, number] => [10 + u * 100, 74 - 52 * Math.sin(u * Math.PI)];
  const at = 0.06 + 0.44 * ease(t);
  return [[curve(f), 1.1], [L(10, 74, 110, 74), 0.5], [C(f(at)[0], f(at)[1] - 4.4, 4.4), 'fill'], [L(f(at)[0], f(at)[1], f(at)[0], 74), 0.5]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={17} draw={draw} />;
}
