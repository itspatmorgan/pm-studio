/** @studio-id f2ank12nh9tpj489 */
import { defineVisual } from '@module/visuals';
import { WorkCard } from '@/systems/uads/components/work-card';
import { Sheet } from '../_components/Sheet';

// As the home page has it: two pieces of work, each at work in its own card.
export const visual = defineVisual({ format: 'figure-wide', type: 'page-figure', status: 'selected', live: 'itspatmorgan.com/work' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="grid grid-cols-2 gap-10"><WorkCard of="sublime-agents" /><WorkCard of="query-language" /></div>
    </Sheet>
  );
}
