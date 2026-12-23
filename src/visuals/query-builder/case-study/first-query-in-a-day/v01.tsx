/** @studio-id v1cdzy2p8n2et3ra */
import { Stage, defineVisual } from '@module/visuals';
import { DaysSaved } from '@/systems/uads/components/query-builder';

// The case study's outcome: the days from a data integration to a first custom query, before the builder and after, as its
// row on Work shows it.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='bg-background'>
      <div className='mx-auto w-full max-w-[1120px] px-10'>
        <DaysSaved />
      </div>
    </Stage>
  );
}
