/** @studio-id qpnerfyvk3ezem19 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Use constraints as fuel: Four walls, and a line that makes something of them.
const { R, curve } = pen;
const fold = (v: number) => Math.abs((((v % 2) + 2) % 2) - 1);
const draw: Drawing = t => [[R(27, 12, 66, 66), 2.4], [curve(u => [27 + 66 * fold(u * 10), 12 + 66 * fold(u * 14 + 0.5)], t, 280), 0.7]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={23} draw={draw} rest={1} />;
}
