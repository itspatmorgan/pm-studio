/** @studio-id 8b59knt0w78ss7hy */
import { Stage, defineVisual } from '@module/visuals';
import { Handoff } from '@/systems/uads/components/studio-case';

// The case study's handoff slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <Handoff />
    </Stage>
  );
}
