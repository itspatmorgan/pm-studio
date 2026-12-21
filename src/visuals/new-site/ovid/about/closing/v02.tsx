/** @studio-id k6dsg20szt7d3akk */
import { defineVisual } from '@module/visuals';
import { PassageDrawing, passages } from '@/systems/paper/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// Signs off About: the labyrinth behind, and away.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={passages.away.says}>
      <div className="relative h-[420px]"><PassageDrawing of="away" /></div>
    </Sheet>
  );
}
