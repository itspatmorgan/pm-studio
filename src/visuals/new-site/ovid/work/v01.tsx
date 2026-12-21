/** @studio-id 3bap3ggsw467g1mv */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/paper/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes Work.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Fly the middle course: too low and the sea weighs the feathers down, too high and the sun burns them">
      <div className="relative h-[480px]"><PassageDrawing of="course" /></div>
    </Sheet>
  );
}
