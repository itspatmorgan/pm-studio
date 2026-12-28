/** @studio-id q2rxs3c653c3mek2 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Make first, understand later: the first drawing the site had.
const { L, R, clip, ease, mix } = pen;
const draw: Drawing = t => [
  ...[[46, 66, 28, 12], [50, 54, 20, 12], [42, 44, 36, 10], [56, 28, 9, 16], [52, 20, 17, 8]].map(([x, y, w, h], i): Stroke => [R(x, y - 26 * (1 - ease(clip(t, i * 0.1, i * 0.1 + 0.16))), w, t > i * 0.1 ? h : 0), 1.1]),
  ...[[86, 20, 78], [93, 44, 78]].map(([x, a, b], i): Stroke => [t > 0.62 ? `${L(x, a, x, mix(a, b, clip(t, 0.62 + i * 0.14, 0.82 + i * 0.16)))}${L(x - 2, a, x + 2, a)}${t > 0.96 ? L(x - 2, b, x + 2, b) : ''}` : '', 0.5]),
  [L(20, 78, 100, 78), 0.5],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={3} draw={draw} />;
}
