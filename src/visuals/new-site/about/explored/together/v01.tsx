/** @studio-id 6mykzyv4yf4thqz6 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// About, the room: one leads and one follows.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.together.says}>
      <div className="relative h-[420px]"><PassageDrawing of="together" /></div>
    </Sheet>
  );
}
