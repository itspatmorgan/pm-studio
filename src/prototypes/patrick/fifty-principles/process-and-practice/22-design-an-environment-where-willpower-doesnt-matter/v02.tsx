/** @studio-id zmkeghsrr47zt7bv */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Design an environment where willpower doesn’t matter: The slope does the work.
const { C, L, P, curve, ease, mix, range } = pen;
const f = (u: number): [number, number] => [12 + u * 96, 24 + 50 * ease(u)];
const draw: Drawing = t => {
  const u = mix(0.07, 0.93, ease(t));
  const [a, b] = [f(u - 0.005), f(u + 0.005)];
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [[curve(f), 1.6], ...range(17).map((i): Stroke => [P([f(i / 16), [f(i / 16)[0], 80]]), 0.5]), [L(12, 80, 108, 80), 0.8], [C(f(u)[0] + Math.sin(turn) * 7.2, f(u)[1] - Math.cos(turn) * 7.2, 6.4), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={22} draw={draw} rest={1} />;
}
