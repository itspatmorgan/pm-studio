/** @studio-id 6ew6bakdry79bv3e */
import { Stage, defineVisual } from '@module/visuals';
import { AgentFlow } from '@/systems/uads/components/expansion';

// The case study's mapping slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 18, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <AgentFlow />
    </Stage>
  );
}
