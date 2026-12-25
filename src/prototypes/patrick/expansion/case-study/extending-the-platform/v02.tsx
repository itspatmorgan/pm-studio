/** @studio-id 38t63cqb1cam56fb */
import { Stage, defineVisual } from '@module/visuals';
import { Kits } from '@/systems/uads/components/expansion';

// The case study's outcome slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 6, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <Kits />
    </Stage>
  );
}
