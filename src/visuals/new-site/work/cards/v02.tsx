/** @studio-id 2rdbjztwthz34zgg */
import { defineVisual } from '@module/visuals';
import { WorkCard } from '@/systems/uads/components/work-card';
import { Sheet } from '../../_components/Sheet';

// All four, for a page about nothing else.
export const visual = defineVisual({ format: 'figure-wide', type: 'page-figure', live: 'itspatmorgan.com/work' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto grid w-[860px] grid-cols-2 gap-x-10 gap-y-8">
        <WorkCard of="sublime-agents" /><WorkCard of="query-language" /><WorkCard of="design-studio" /><WorkCard of="expansion" />
      </div>
    </Sheet>
  );
}
