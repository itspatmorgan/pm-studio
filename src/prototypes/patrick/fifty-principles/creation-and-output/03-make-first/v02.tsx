/** @studio-id rcf88t8pc981ah6a */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Make first, understand later: The thing stands, solid, and only then is it measured.
const { L, R, clip, ease, mix } = pen;
const draw: Drawing = t => [
  ...[[38, 56, 34, 20], [44, 34, 22, 22.2], [34, 20, 42, 14.2]].map(([x, y, w, h], i): Stroke => [t > i * 0.16 ? R(x, y - 16 * (1 - ease(clip(t, i * 0.16, i * 0.16 + 0.2))), w, h) : '', 'fill']),
  [L(16, 76, 104, 76), 0.8],
  [t > 0.6 ? `${L(90, 20, 90, mix(20, 76, clip(t, 0.6, 0.95)))}${[20, 34, 56].filter(y => mix(20, 76, clip(t, 0.6, 0.95)) >= y).map(y => L(86.5, y, 93.5, y)).join('')}` : '', 0.8],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={3} draw={draw} rest={1} />;
}
