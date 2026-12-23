/** @studio-id 3bap3ggsw467g1mv */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closed Work, before the compass; it now closes About (about/closing/v04).
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Fly the middle course: too low and the sea weighs the feathers down, too high and the sun burns them">
      <div className="relative h-[480px]"><PassageDrawing of="course" /></div>
    </Sheet>
  );
}
