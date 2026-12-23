/** @studio-id zdc18r61gdgjhjx5 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// The way out with the sea made of the plan: Home's cells laid on the water in perspective, each ruled like the sea, and a low sun's
// road of sand across them. Calm: it divides slowly as it opens, and the lines breathe.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic', status: 'rejected' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.tide.says}>
      <div className="relative h-[440px]"><PassageDrawing of="tide" /></div>
    </Sheet>
  );
}
