/** @studio-id sj2ejqt17khegj0z */
import { Stage, defineVisual } from '@module/visuals';
import { RuleEditor } from '@/systems/uads/components/expansion/published';

// The case study's problem slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <RuleEditor />
    </Stage>
  );
}
