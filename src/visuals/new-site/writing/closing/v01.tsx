/** @studio-id 4jty44djzswjpyxd */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes Writing.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic', status: 'selected', live: 'itspatmorgan.com/writing' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Icarus chases the feathers the breeze has lifted">
      <div className="relative h-[480px]"><PassageDrawing of="breeze" /></div>
    </Sheet>
  );
}
