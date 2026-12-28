/** @studio-id srzm5mfb8jtah74c */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Published beats perfect: The perfect one is still in its box. The rough one got out.
const { C, R, TAU, curve, ease, mix } = pen;
const rough = (x: number, y: number) => curve(u => {
  const r = 14 * (1 + 0.11 * Math.sin(u * TAU * 2 + 3.15) + 0.077 * Math.sin(u * TAU * 3 + 7.2));
  return [x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r];
}) + 'z';
const draw: Drawing = t => [[R(10, 19, 48, 52), 0.8], [C(34, 45, 14), 0.8], [rough(mix(34, 94, ease(t)), 45), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={4} draw={draw} rest={1} />;
}
