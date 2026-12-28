/** @studio-id kdk73m6re6dk8amt */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Ideas need air to breathe: Shut in, it stays a dot. Let out, it grows.
const { C, clip, ease } = pen;
const sizes = [2.8, 4.6, 7.4, 11.5];
const draw: Drawing = t => {
  let far = 10;
  return [[C(24, 66, 10), 0.9], [C(24, 66, 1.8), 'fill'], ...sizes.map((r, i): Stroke => {
    const at = far + 3 + r;
    far = at + r;
    return [C(24 + Math.cos(-0.5) * at, 66 + Math.sin(-0.5) * at, r * ease(clip(t, i * 0.22, i * 0.22 + 0.3))), i === 3 ? 'fill' : 0.9];
  })];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={5} draw={draw} rest={1} />;
}
