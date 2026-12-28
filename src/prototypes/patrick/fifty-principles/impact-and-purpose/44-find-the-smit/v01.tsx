/** @studio-id y9b20ffqsv3wd2gx */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Find the SMIT: the first drawing the site had.
const { C, range } = pen;
const draw: Drawing = t => [...range(60).map((i): Stroke => {
  const [x, y] = [9 + (i % 10) * 11.3, 11 + Math.floor(i / 10) * 13.6];
  return [Math.hypot(x - 66, y - 45) > 4 + t * 22 ? C(x, y, 2.6) : '', 0.6];
}), [C(66, 45, 2.6 + t * 18), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={44} draw={draw} />;
}
