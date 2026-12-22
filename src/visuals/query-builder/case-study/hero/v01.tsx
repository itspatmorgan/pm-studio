/** @studio-id qrfnm5n8rv3snrg2 */
import { Stage, defineVisual } from '@module/visuals';
import { QueryBuilderDemo } from '@/systems/uads/components/query-builder';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/query-language' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryBuilderDemo />
    </Stage>
  );
}
