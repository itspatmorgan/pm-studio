/** @studio-id r6k5551273e585b8 */
import { Stage, defineVisual } from '@module/visuals';
import { AgentFlow } from '@/systems/website/components/expansion';

// The case study's mapping slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <AgentFlow />
    </Stage>
  );
}
