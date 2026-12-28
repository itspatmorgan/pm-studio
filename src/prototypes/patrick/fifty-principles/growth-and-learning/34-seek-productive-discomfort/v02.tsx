/** @studio-id vabmqjejsey1j0ze */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Seek productive discomfort: What you can do now, and one step outside it.
const { C, ease, mix } = pen;
const draw: Drawing = t => {
  const r = mix(0, 35, ease(t));
  return [[C(60, 45, 25), 2.6], [C(60, 45, 35), 0.7], [C(60 + Math.cos(-0.75) * r, 45 + Math.sin(-0.75) * r, 5), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={34} draw={draw} rest={1} />;
}
