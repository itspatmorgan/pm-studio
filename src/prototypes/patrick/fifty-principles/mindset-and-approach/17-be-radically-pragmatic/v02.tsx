/** @studio-id 4ntwfymvp1dcncbf */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be radically pragmatic: As high as it will go, and still tied to the ground.
const { C, L, P, ease, mix, n } = pen;
const draw: Drawing = t => {
  const [x, y] = [mix(34, 88, ease(t)), mix(66, 25, ease(t))];
  const [ux, uy] = [0.6, -0.8];
  const at = (a: number, b: number) => [x + ux * a - uy * b, y + uy * a + ux * b];
  const tail = at(-20, 0);
  return [
    [L(10, 80, 110, 80), 1],
    [`M22 80Q${n(mix(28, 62, ease(t)))} ${n(mix(80, 74, t))} ${n(tail[0])} ${n(tail[1])}`, 0.9],
    // Four panels, with the kite's two sticks showing between them.
    [[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => P([at(a * 0.7, b * 0.7), at(a > 0 ? 13.5 : -20, b * 0.7), at(a * 0.7, b * 12)], true)).join(''), 'fill'],
    [C(22, 80, 2.6), 'fill'],
  ];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={17} draw={draw} rest={1} />;
}
