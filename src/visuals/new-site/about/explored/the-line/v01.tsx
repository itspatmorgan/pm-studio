/** @studio-id eqvqe3njk9m91bd6 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// About, the line: the thread finds the door and flies.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.out.says}>
      <div className="relative h-[520px]"><PassageDrawing of="out" /></div>
    </Sheet>
  );
}
