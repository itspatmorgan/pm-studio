/** @studio-id gn1g3a07hb9yj1f5 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// For the middle of About, at the career: one line through Home's plan, looping back on itself a turn for each place, until it
// rises out of the plan as a feather.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.meander.says}>
      <div className="relative h-[440px]"><PassageDrawing of="meander" /></div>
    </Sheet>
  );
}
