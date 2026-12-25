/** @studio-id pmenant3s3cxjksk */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// About, advertising: the plan, then the feather made over it.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.plan.says}>
      <div className="relative h-[360px]"><PassageDrawing of="plan" /></div>
    </Sheet>
  );
}
