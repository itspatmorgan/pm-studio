/** @studio-id t782zv6q5x1639hh */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Partner with AI, don’t just use it: One smooth, one stepped, taking turns to lead.
const { P, TAU, curve, range } = pen;
const wave = (u: number) => 23 * Math.sin(u * TAU * 1.5);
const draw: Drawing = t => {
  const k = range(26 * t);
  return [
    [curve(u => [8 + u * 104, 45 - wave(u)], t, 180), 2.6],
    [P([[8, 45], ...k.flatMap(i => { const y = 45 + wave((i + 0.5) / 26); return [[8 + i * 4, y], [12 + i * 4, y]]; }), ...(t === 1 ? [[112, 45]] : [])]), 1],
  ];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={28} draw={draw} rest={1} />;
}
