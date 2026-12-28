/** @studio-id 5j35aq5h1cggze0h */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Guide rather than control: the first drawing the site had.
const { C, curve, mix, range } = pen;
const draw: Drawing = t => {
  const [x, y] = [mix(30, 88, t), 45 - Math.sin(t * Math.PI) * 14];
  return [...range(16).map((i): Stroke => [curve(u => {
    const [a, b] = [6 + u * 108, 9 + i * 4.8];
    const d = Math.hypot(a - x, (b - y) * 1.2);
    return [a, b + Math.sign(b - y || 1) * 12 * Math.exp(-((d / 15) ** 2))];
  }), 0.7]), [C(x, y, 6), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={27} draw={draw} />;
}
