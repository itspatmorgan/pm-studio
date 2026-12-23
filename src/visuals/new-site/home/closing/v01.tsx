/** @studio-id j3w3z2m4bqqmz302 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes the home page.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="He lays feathers in order, the smallest first, to make wings">
      <div className="relative h-[480px]"><PassageDrawing of="wings" /></div>
    </Sheet>
  );
}
