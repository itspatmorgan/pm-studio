/** @studio-id 3ry5rwabtyhyd4rk */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// All media is multimedia: One circle, said four ways.
const { C, L, clip, range } = pen;
const r = 17;
const half = (d: number) => Math.sqrt(Math.max(0, r * r - d * d));
const lines = range(8).map(i => -14.7 + i * 4.2);
const ways: Stroke[] = [
  [C(38, 25, r), 'fill'],
  [lines.map(d => L(82 - half(d), 25 + d, 82 + half(d), 25 + d)).join(''), 1.2],
  [range(64).map(i => { const [x, y] = [((i % 8) - 3.5) * 4.2, (Math.floor(i / 8) - 3.5) * 4.2]; return Math.hypot(x, y) < r - 0.8 ? C(38 + x, 65 + y, 1.25) : ''; }).join(''), 'fill'],
  [lines.map(d => L(82 + d, 65 - half(d), 82 + d, 65 + half(d))).join(''), 2.2],
];
const draw: Drawing = t => ways.map(([d, w], i): Stroke => [d, w, i ? clip(t, i * 0.25, i * 0.25 + 0.12) : 1]);

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={29} draw={draw} rest={1} />;
}
