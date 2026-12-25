/** @studio-id ergrq6hkbv0jycd1 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// A feather cut by the plan: the natural outline, Home's cells inside it running along the shaft, each with a fill from the key or
// sand. For under About's title, as the vane is, or for a page's close.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic', status: 'rejected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="relative h-[440px]"><PassageDrawing of="quill" /></div>
    </Sheet>
  );
}
