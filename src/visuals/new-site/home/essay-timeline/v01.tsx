/** @studio-id bg127a24gzmye5xn */
import { defineVisual } from '@module/visuals';
import { EssaysProvider, EssayTimeline } from '@/systems/uads/components/essay-timeline';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { Sheet } from '../../_components/Sheet';

// As the home page has it: a line for every essay itspatmorgan.com publishes, with a few to begin with set taller.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com and /writing' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <EssaysProvider essays={usePublishedEssays()}>
        <EssayTimeline lit={3} picks={[3, 6, 8]} />
      </EssaysProvider>
    </Sheet>
  );
}
