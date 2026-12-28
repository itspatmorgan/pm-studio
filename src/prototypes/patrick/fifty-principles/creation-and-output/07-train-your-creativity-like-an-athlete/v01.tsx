/** @studio-id p82t70aqvvcfs8w9 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Train your creativity like an athlete: the first drawing the site had.
const { C, L, TAU, curve } = pen;
const draw: Drawing = t => {
  const f = (u: number): [number, number] => [8 + u * 104, 68 - u * 34 - Math.max(0, Math.sin(u * TAU * 4)) * 18 + Math.max(0, -Math.sin(u * TAU * 4)) * 5];
  return [[L(8, 68, 112, 34), 0.5, 0.5], [curve(f, t, 160), 1.4], [C(...f(Math.round(t * 160) / 160), 2.4), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={7} draw={draw} />;
}
