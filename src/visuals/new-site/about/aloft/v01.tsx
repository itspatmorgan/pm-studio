/** @studio-id 1kc1ex4yg6q7vaqe */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// About, now: the wings made and worn, small, in the margin on the thread.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com/about' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.aloft.says}>
      <div className="relative mx-auto h-[152px] w-[216px]"><PassageDrawing of="aloft" /></div>
    </Sheet>
  );
}
