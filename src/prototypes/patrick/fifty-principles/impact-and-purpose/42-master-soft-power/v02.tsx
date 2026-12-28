/** @studio-id 7b4m8j57xcrd1tth */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Master soft power: Nothing is pushed, and everything turns to it.
const { C, L, ease, mix, range } = pen;
const draw: Drawing = t => {
  const [x, y] = [mix(20, 84, ease(t)), 45 - Math.sin(t * Math.PI) * 18 - 8 * t];
  return [...range(117).map((i): Stroke => {
    const [a, b] = [12 + (i % 13) * 8, 13 + Math.floor(i / 13) * 8];
    const g = Math.atan2(y - b, x - a);
    return [Math.hypot(x - a, y - b) < 9 ? '' : L(a - Math.cos(g) * 2.8, b - Math.sin(g) * 2.8, a + Math.cos(g) * 2.8, b + Math.sin(g) * 2.8), 0.9];
  }), [C(x, y, 6), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={42} draw={draw} rest={1} />;
}
