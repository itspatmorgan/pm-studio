/** @studio-id v0erkdfxn3mybg0z */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Create from a place of love: It starts small and solid, and goes out and out.
const { TAU, curve, ease, mix, range } = pen;
const draw: Drawing = t => range(5).map((i): Stroke => {
  const s = i ? mix(0.42, 0.42 + i * 0.42, ease(t)) : 0.42;
  return [curve(u => [60 + 16 * Math.sin(u * TAU) ** 3 * s, 50 - (5 + 13 * Math.cos(u * TAU) - 5 * Math.cos(2 * u * TAU) - 2 * Math.cos(3 * u * TAU) - Math.cos(4 * u * TAU)) * s]) + 'z', i ? 0.9 : 'fill'];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={15} draw={draw} rest={1} />;
}
