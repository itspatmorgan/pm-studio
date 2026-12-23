/** @studio-id 49yyk6ddffxmn6hb */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Closes About: Daedalus flying ahead, as a bird leads its young out of the nest, after the letter hopes to guide others finding
// their own ways ahead.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com/about' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.together.says}>
      <div className="relative h-[420px]"><PassageDrawing of="together" /></div>
    </Sheet>
  );
}
