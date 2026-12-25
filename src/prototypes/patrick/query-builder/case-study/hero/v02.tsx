/** @studio-id 27pxkxsxycg4gm2t */
import { Stage, defineVisual } from '@module/visuals';
import { QueryBuilderDemo } from '@/systems/uads/components/query-builder';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryBuilderDemo />
    </Stage>
  );
}
