/** @studio-id dcxtp17q3hmahy97 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Breaks About after its first letter: the labyrinth. It closed the page once, before the way out.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com/about' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="So many winding ways that Daedalus himself could hardly find the door again">
      <div className="relative h-[480px]"><PassageDrawing of="labyrinth" /></div>
    </Sheet>
  );
}
