/** @studio-id krgaek2hw5prswd5 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/paper/components/ovid';
import { Sheet } from '../_components/Sheet';

// Closed the Design Studio page, which has no part of the story now. Kept for another use.
export const visual = defineVisual({ format: 'figure-wide', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="He binds them with thread and wax, then bends them, so they look like a real bird’s">
      <div className="relative h-[480px]"><PassageDrawing of="binding" /></div>
    </Sheet>
  );
}
