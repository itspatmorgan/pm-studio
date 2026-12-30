/** @studio-id dm8cf3nk39qxqa08 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes Work: the compass stands up off the paper, seen from a little in front, its knot straight above the middle of its
// points, so it turns smoothly all the way round while its arms lengthen and shorten.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic', live: 'itspatmorgan.com/work', note: 'The knot flips to the other side partway round, which reads as a bug. It should turn smoothly all the way, and the joint can flex.' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Two iron arms joined at one knot: while one stands still, the other draws a circle">
      <div className="relative h-[480px]"><PassageDrawing of="compass" /></div>
    </Sheet>
  );
}
