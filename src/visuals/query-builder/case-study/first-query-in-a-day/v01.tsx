/** @studio-id v1cdzy2p8n2et3ra */
import { Stage, defineVisual } from '@module/visuals';
import { Quote } from '@/systems/uads/components/case-study';
import { DaysSaved } from '@/systems/uads/components/query-builder';

// The case study's outcome slide: the days from a data integration to a first custom query, before the builder and after, then
// what a customer said of it, as the case study sets them.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/query-language' });

export default function View() {
  return (
    <Stage format='scene' className='bg-background'>
      <div className='mx-auto w-full max-w-[1120px] px-10'>
        <DaysSaved />
        <Quote by='Genesis, shared by JupiterOne’s CRO'>“The real gap between them and J1 is around ease of use… We really like the query builder for that exact reason.”</Quote>
      </div>
    </Stage>
  );
}
