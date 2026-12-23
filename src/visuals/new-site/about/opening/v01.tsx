/** @studio-id nkny58jhn85jw7f7 */
import { defineVisual } from '@module/visuals';
import { Vane } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Opens About, under its title: a feather so close only its vane is left.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com/about' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <Vane />
    </Sheet>
  );
}
