/** @studio-id r6k5551273e585b8 */
import { Stage, defineVisual } from '@module/visuals';
import { AgentFlow } from '@/systems/uads/components/expansion';

// The case study's mapping slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <AgentFlow />
    </Stage>
  );
}
