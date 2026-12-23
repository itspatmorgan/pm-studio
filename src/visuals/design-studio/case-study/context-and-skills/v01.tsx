/** @studio-id ywkfjkz5nrvp7ddf */
import { Stage, defineVisual } from '@module/visuals';
import { RulesMap } from '@/systems/uads/components/studio-case';

// The case study's agents slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <RulesMap />
    </Stage>
  );
}
