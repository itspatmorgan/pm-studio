/** @studio-id gxyqn6q8ktqea48m */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Set your mind to Unknown Arts: A way out of the labyrinth, and on into what's outside.
const { C, P, TAU, curve, mix, range } = pen;
const ring = (i: number) => 8 + i * 6.8;
const gap = (i: number) => i * 2.3 + 0.6;
const way: number[][] = [[60, 45]];
range(5).forEach(i => {
  const far = ring(i) + (i === 4 ? 9 : 3.4);
  const on = (g: number) => [60 + Math.cos(g) * far, 45 + Math.sin(g) * far];
  way.push(on(gap(i)));
  if (i < 4) range(24).forEach(k => way.push(on(mix(gap(i), gap(i + 1), (k + 1) / 24))));
});
const draw: Drawing = t => {
  const seen = way.slice(0, Math.max(1, Math.round(way.length * t)));
  const [x, y] = seen[seen.length - 1];
  return [...range(5).map((i): Stroke => {
    const h = 3 / ring(i);
    return [curve(u => { const g = gap(i) + h + u * (TAU - 2 * h); return [60 + Math.cos(g) * ring(i), 45 + Math.sin(g) * ring(i)]; }), 0.7];
  }), [P(seen), 2.2], [C(x, y, 3.8), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={50} draw={draw} rest={1} />;
}
