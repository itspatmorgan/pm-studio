/** @studio-id 9wz59as1hqkqgahz */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/paper/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// Closes About: the middle course, moved from Work.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Fly the middle course: too low and the sea weighs the feathers down, too high and the sun burns them">
      <div className="relative h-[480px]"><PassageDrawing of="course" /></div>
    </Sheet>
  );
}
