/** @studio-id 8jjcn6f1y0wjewfx */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Find the SMIT: One thing, and room made for it.
const { C, ease, mix, range } = pen;
const draw: Drawing = t => {
  const r = mix(2.6, 20, ease(t));
  return [...range(63).map((i): Stroke => {
    const [x, y] = [16 + (i % 9) * 11, 12 + Math.floor(i / 9) * 11];
    return [Math.hypot(x - 60, y - 45) > r + 3 ? C(x, y, 2.6) : '', 0.8];
  }), [C(60, 45, r), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={44} draw={draw} rest={1} />;
}
