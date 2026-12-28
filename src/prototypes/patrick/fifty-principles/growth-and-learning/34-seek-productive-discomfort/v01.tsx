/** @studio-id hdjzexvgw4ckpjfg */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Seek productive discomfort: the first drawing the site had.
const { C, range } = pen;
const draw: Drawing = t => [...range(6).map((i): Stroke => [C(60, 45, 6 + i * 6.4), 0.5, i < 1 + t * 5 ? 1 : 0.25]), [C(60, 45, 9 + t * 25), 1.6], [C(60 + (13 + t * 25) * Math.cos(-0.7), 45 + (13 + t * 25) * Math.sin(-0.7), 3.2), 'fill']];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={34} draw={draw} />;
}
