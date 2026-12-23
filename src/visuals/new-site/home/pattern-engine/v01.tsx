/** @studio-id 6x9xtmrjz63khd1p */
import { defineVisual } from '@module/visuals';
import { PatternField } from '@/systems/uads/components/pattern-field';
import { Sheet } from '../../_components/Sheet';

// As the home page has it: one drawing, large and live, beside seven more.
export const visual = defineVisual({ format: 'figure', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto w-[772px]"><PatternField /></div>
    </Sheet>
  );
}
