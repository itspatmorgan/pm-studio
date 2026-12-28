/** @studio-id qeyp7jy9z73w3jyx */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Improvise, processize, productize: the first drawing the site had.
const { R, TAU, clip, curve } = pen;
const draw: Drawing = t => [[curve(u => [24 + Math.sin(u * 31) * 12 + Math.cos(u * 17) * 4, 45 + Math.cos(u * 23) * 13 + Math.sin(u * 41) * 4], clip(t, 0, 0.4), 200), 0.7], [curve(u => [60 + Math.cos(u * TAU * 3) * (13 - u * 2), 45 + Math.sin(u * TAU * 3) * (13 - u * 2)], clip(t, 0.35, 0.7), 140), 0.9], [R(83, 32, 26, 26 * clip(t, 0.7, 1)), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={43} draw={draw} />;
}
