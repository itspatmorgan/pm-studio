/** @studio-id h798m5jzs7ek9cvr */
import { Stage, defineVisual } from '@module/visuals';
import { MiddleGround } from '@/systems/uads/components/studio-case';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 5, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <MiddleGround />
    </Stage>
  );
}
