/** @studio-id qbns2hqfn0h60vm9 */
import { Stage, defineVisual } from '@module/visuals';
import { QuerySearchBlank } from '@/systems/uads/components/query-builder';

// The case study's problem slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/query-language' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QuerySearchBlank />
    </Stage>
  );
}
