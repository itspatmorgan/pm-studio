/** @studio-id krgaek2hw5prswd5 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes Principles, with a feather for each of the fifty.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="He binds them with thread and wax, then bends them, so they look like a real bird’s">
      <div className="relative h-[480px]"><PassageDrawing of="binding" /></div>
    </Sheet>
  );
}
