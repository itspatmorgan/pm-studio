/** @studio-id 4zd0e4tex8mnkdgz */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Guide rather than control: Firm banks, and a line free to wander between them.
const { C, TAU, clip, curve } = pen;
const s = (u: number) => 45 - 17 * Math.sin(u * TAU * 0.95);
const bank = (d: number) => curve(u => [10 + u * 100, s(u) + d]);
const way = (u: number): [number, number] => [10 + u * 100, s(u) + 7.5 * Math.sin(u * 34) * Math.sin(Math.PI * clip(u, -0.05, 1.05))];
const draw: Drawing = t => [[bank(-15), 2.6], [bank(15), 2.6], [curve(way, t, 200), 0.9], [C(way(t)[0], way(t)[1], 2.8), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={27} draw={draw} rest={1} />;
}
