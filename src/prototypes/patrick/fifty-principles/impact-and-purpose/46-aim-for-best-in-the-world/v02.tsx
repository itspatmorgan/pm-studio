/** @studio-id 3j9fbfntv4ypdp9z */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Aim for “best in the world, bar none”: Everyone stops at the bar. One doesn't.
const { L, R, clip, ease, mix, range } = pen;
const draw: Drawing = t => [
  [L(8, 46, 112, 46), 0.9],
  ...range(8).map((i): Stroke => { const [x, own] = [12 + i * 12.6, i === 5]; const top = own ? mix(80, 8, ease(t)) : mix(80, 49, ease(clip(t * 1.6))); return [R(x, top, 7.8, 80 - top), own ? 'fill' : 0.9]; }),
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={46} draw={draw} rest={1} />;
}
