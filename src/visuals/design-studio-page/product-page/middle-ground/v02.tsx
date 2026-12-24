/** @studio-id s8sp96dm7r67g5y4 */
import { Stage, defineVisual } from '@module/visuals';
import { Ground } from '@/systems/uads/components/design-studio';

// v01’s three cards in a row, drawn as one band. What’s flexible is hatched in from the left, what’s true to the product from the right, and
// Design Studio is where they cross.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <Ground />
    </Stage>
  );
}
