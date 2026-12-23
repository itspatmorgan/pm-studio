/** @studio-id 3qfa7p78v32shbgm */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// About, code: feathers laid in order like a line being typed.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.row.says}>
      <div className="relative h-[360px]"><PassageDrawing of="row" /></div>
    </Sheet>
  );
}
