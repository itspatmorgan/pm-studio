/** @studio-id jy4wdb5m9634e623 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Master soft power: the first drawing the site had.
const { C, L, TAU, mix, range } = pen;
const draw: Drawing = t => {
  const [x, y] = [mix(14, 106, t), 45 + Math.sin(t * TAU) * 16];
  return [...range(117).map((i): Stroke => {
    const [a, b] = [12 + (i % 13) * 8, 9 + Math.floor(i / 13) * 9];
    const g = Math.atan2(y - b, x - a);
    return [L(a - Math.cos(g) * 3, b - Math.sin(g) * 3, a + Math.cos(g) * 3, b + Math.sin(g) * 3), 0.8];
  }), [C(x, y, 4.6), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={42} draw={draw} />;
}
