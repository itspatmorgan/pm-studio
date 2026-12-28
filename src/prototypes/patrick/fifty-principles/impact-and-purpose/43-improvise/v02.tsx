/** @studio-id 3yshasap7xrham6y */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Improvise, processize, productize: A scribble, then a loop, then a thing. All one size.
const { R, TAU, clip, curve, ease } = pen;
const draw: Drawing = t => [
  [curve(u => [24 + 14 * Math.sin(u * TAU * 5 + 0.6) * (0.75 + 0.25 * Math.cos(u * TAU * 2)), 45 + 14 * Math.cos(u * TAU * 4) * (0.8 + 0.2 * Math.sin(u * TAU * 3))], clip(t, 0, 0.4), 260), 0.8],
  [t > 0.35 ? curve(u => [60 + Math.sin(u * TAU) * 14, 45 - Math.cos(u * TAU) * 14], clip(t, 0.35, 0.65)) : '', 2],
  [R(82, 59 - 28 * ease(clip(t, 0.65, 0.95)), 28, 28 * ease(clip(t, 0.65, 0.95))), 'fill'],
];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={43} draw={draw} rest={1} />;
}
