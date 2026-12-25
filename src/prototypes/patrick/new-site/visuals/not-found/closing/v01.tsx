/** @studio-id hjg6jf1jp3bpf2af */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes the page for an address that leads nowhere: lost in the labyrinth.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic', status: 'selected', live: 'itspatmorgan.com’s not-found page' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="So many winding ways that Daedalus himself could hardly find the door again">
      <div className="relative h-[480px]"><PassageDrawing of="lost" /></div>
    </Sheet>
  );
}
