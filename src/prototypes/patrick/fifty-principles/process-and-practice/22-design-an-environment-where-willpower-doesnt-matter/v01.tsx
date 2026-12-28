/** @studio-id qq2wbcx55n220npe */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Design an environment where willpower doesn’t matter: the first drawing the site had.
const { C, L, P, curve, ease, range } = pen;
const draw: Drawing = t => {
  const f = (u: number): [number, number] => [12 + u * 92, 26 + 48 * ease(u)];
  const at = ease(t) * 0.94;
  return [[curve(f), 1.2], ...range(15).map((i): Stroke => [P([f(i / 15), [f(i / 15)[0], 80]]), 0.4, 0.6]), [C(f(at)[0] + 2, f(at)[1] - 6.4, 5.6), 'fill'], [L(12, 80, 104, 80), 0.5]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={22} draw={draw} />;
}
