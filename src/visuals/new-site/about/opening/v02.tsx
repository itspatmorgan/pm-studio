/** @studio-id t4yafvwptjhb3t16 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../_components/Sheet';

// Opens About: the thread never finds the middle.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.lost.says}>
      <div className="relative h-[480px]"><PassageDrawing of="lost" /></div>
    </Sheet>
  );
}
