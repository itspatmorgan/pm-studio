/** @studio-id a7debhmr454g9jg1 */
import { Stage, defineVisual } from '@module/visuals';
import { DaysToQuery } from '@/systems/uads/components/query-builder';

// The case study's outcome: the days from a data integration to a first custom query, before the builder and after, counted out.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 6, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <DaysToQuery />
    </Stage>
  );
}
