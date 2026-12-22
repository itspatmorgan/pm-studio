/** @studio-id ab2v1jww6n6j37x1 */
import { Stage, defineVisual } from '@module/visuals';
import { QuerySentence } from '@/systems/uads/components/query-builder';

// The case study's insight slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/query-language' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QuerySentence />
    </Stage>
  );
}
