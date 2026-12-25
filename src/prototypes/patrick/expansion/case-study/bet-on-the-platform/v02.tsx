/** @studio-id 08bj7bqj222d4b5t */
import { Stage, defineVisual } from '@module/visuals';
import { ThreePieces } from '@/systems/uads/components/expansion';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 6.5, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <ThreePieces />
    </Stage>
  );
}
