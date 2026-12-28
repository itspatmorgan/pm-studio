/** @studio-id trm8md8rq2dpbdxe */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Cultivate scenius: the first drawing the site had.
const { C, P, TAU, range } = pen;
const draw: Drawing = t => {
  const at = range(13).map(i => [60 + Math.cos((i / 13) * TAU) * 34, 45 + Math.sin((i / 13) * TAU) * 34]);
  return [...at.flatMap((a, i) => at.slice(i + 1).map((b, j): Stroke => [(i * 5 + j * 3) % 24 < t * 24 ? P([a, b]) : '', 0.4])), ...at.map(([x, y]): Stroke => [C(x, y, 2.5), 'fill'])];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={37} draw={draw} />;
}
