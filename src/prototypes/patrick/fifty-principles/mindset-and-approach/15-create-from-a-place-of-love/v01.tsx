/** @studio-id r6rtjz32b8nw6zw9 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Create from a place of love: the first drawing the site had.
const { TAU, curve, mix, range } = pen;
const draw: Drawing = t => range(9).map((i): Stroke => {
  const s = (i + 1) * mix(0.3, 1, t) * 0.235;
  return [curve(u => [60 + 16 * Math.sin(u * TAU) ** 3 * s, 42 - (13 * Math.cos(u * TAU) - 5 * Math.cos(2 * u * TAU) - 2 * Math.cos(3 * u * TAU) - Math.cos(4 * u * TAU)) * s]), i ? 0.7 : 'fill'];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={15} draw={draw} />;
}
