/** @studio-id dcxtp17q3hmahy97 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/paper/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// Closed About once, before the way out.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="So many winding ways that Daedalus himself could hardly find the door again">
      <div className="relative h-[480px]"><PassageDrawing of="labyrinth" /></div>
    </Sheet>
  );
}
