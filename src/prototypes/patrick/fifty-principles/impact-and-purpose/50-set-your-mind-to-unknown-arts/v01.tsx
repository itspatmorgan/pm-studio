/** @studio-id b7j62rqk5hehvm1t */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Set your mind to Unknown Arts: the first drawing the site had.
const { C, P, TAU, curve, mix, range } = pen;
const draw: Drawing = t => {
  const ring = (i: number) => 8 + i * 6.4;
  const gap = (i: number) => i * 2.3 + 0.6;
  const way: number[][] = [];
  range(5).forEach(i => {
    const r = i ? ring(i - 1) + 3.2 : 0;
    const [from, to] = [i ? gap(i - 1) : gap(0), gap(i)];
    range(16).forEach(k => way.push([60 + Math.cos(mix(from, to, k / 15)) * r, 45 + Math.sin(mix(from, to, k / 15)) * r]));
  });
  const [gx, gy] = [Math.cos(gap(4)), Math.sin(gap(4))];
  way.push([60 + gx * 40, 45 + gy * 40], [60 + gx * 44, 45 + gy * 44]);
  const seen = way.slice(0, Math.max(1, Math.round(way.length * t)));
  const [x, y] = seen[seen.length - 1];
  return [...range(5).map((i): Stroke => [curve(u => [60 + Math.cos(gap(i) + 3 / ring(i) + u * (TAU - 6 / ring(i))) * ring(i), 45 + Math.sin(gap(i) + 3 / ring(i) + u * (TAU - 6 / ring(i))) * ring(i)]), 1]), [P(seen), 0.7], [C(x, y, 2.4), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={50} draw={draw} />;
}
