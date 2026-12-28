/** @studio-id hd1rpvhq453apwyj */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Curation is creation: the first drawing the site had.
const { R, ease, mix, spread } = pen;
const many = spread(4, 70);
const draw: Drawing = t => many.slice(0, 48).map(([x, y], i): Stroke => {
  const chosen = i % 8 === 3;
  const k = ease(t);
  const [a, b] = [10 + x * 100, 10 + y * 70];
  const [p, q] = chosen ? [mix(a, 20 + Math.floor(i / 8) * 16, k), mix(b, 45, k)] : [a, b];
  return [R(p - (chosen ? mix(2, 5, k) : 2), q - (chosen ? mix(2, 5, k) : 2), chosen ? mix(4, 10, k) : 4, chosen ? mix(4, 10, k) : 4), chosen ? 'fill' : 0.5, chosen ? 1 : 1 - k * 0.75];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={12} draw={draw} />;
}
