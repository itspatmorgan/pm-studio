/** @studio-id ncag8gd99hg1z9xn */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes Work: the compass, one arm still while the other draws a circle over the plan.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', live: 'itspatmorgan.com/work' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Two iron arms joined at one knot: while one stands still, the other draws a circle">
      <div className="relative h-[480px]"><PassageDrawing of="compass" /></div>
    </Sheet>
  );
}
