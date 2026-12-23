/** @studio-id 2sn0qcngc5r05f3c */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// The way out, as About's closing, at the vane's scale and without its icons: the sea in fine lines, the islands as cells of the
// plan, a low sun's light on the water, and the two of them going into it. v01 drew it as a small picture.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.offing.says}>
      <div className="relative h-[440px]"><PassageDrawing of="offing" /></div>
    </Sheet>
  );
}
