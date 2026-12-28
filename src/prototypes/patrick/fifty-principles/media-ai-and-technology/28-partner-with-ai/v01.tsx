/** @studio-id e8pw5hg6qvqqznt1 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Partner with AI, don’t just use it: the first drawing the site had.
const { P, TAU, curve, range } = pen;
const draw: Drawing = t => {
  const wave = (u: number) => Math.sin(u * TAU * 1.75);
  return [[curve(u => [8 + u * 104, 45 - wave(u) * 22], t, 160), 2], [P(range(27 * t + 1).flatMap(i => [[8 + i * 3.85, 45 + wave(i / 27) * 22], [8 + (i + 1) * 3.85, 45 + wave(i / 27) * 22]])), 0.9]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={28} draw={draw} />;
}
