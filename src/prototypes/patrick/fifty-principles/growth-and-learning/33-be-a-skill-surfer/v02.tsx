/** @studio-id v2ykyjb7vjqycja4 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Be a skill surfer: The wave does the carrying.
const { C, L, curve, ease, mix, range } = pen;
const bez = (p: number[][], u: number) => range(2).map(k => (1 - u) ** 3 * p[0][k] + 3 * (1 - u) ** 2 * u * p[1][k] + 3 * (1 - u) * u * u * p[2][k] + u ** 3 * p[3][k]);
// Up its back, over the lip, back under it, and down its face.
const parts = [[[8, 74], [36, 74], [42, 14], [74, 14]], [[74, 14], [92, 14], [100, 28], [92, 38]], [[92, 38], [88, 27], [76, 26], [70, 38]], [[70, 38], [62, 56], [80, 74], [112, 74]]];
const draw: Drawing = t => {
  // It gets bigger as it comes in.
  const k = mix(0.3, 1, ease(t));
  const wave = (u: number): [number, number] => { const i = Math.min(3, Math.floor(u * 4)); const [x, y] = bez(parts[i], u * 4 - i); return [mix(40 + 60 * t, 112, k) - (112 - x) * k, 74 - (74 - y) * k]; };
  const [a, b] = [wave(0.86), wave(0.88)];
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [[L(8, 74, wave(0)[0], 74) + L(wave(1)[0], 74, 112, 74), 2], [curve(wave, 1, 160), 2], [C(a[0] + Math.sin(turn) * 6.4, a[1] - Math.cos(turn) * 6.4, 5), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={33} draw={draw} rest={1} />;
}
