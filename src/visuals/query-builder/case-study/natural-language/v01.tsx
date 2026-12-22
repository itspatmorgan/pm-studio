/** @studio-id e5gn1pkharbke9xp */
import { Stage, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/uads/components/query-builder';

// The case study's today slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/query-language' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryNaturalLanguage />
    </Stage>
  );
}
