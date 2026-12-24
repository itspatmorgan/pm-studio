/** @studio-id hsn1654bhqsfhhg7 */
import { Stage, defineVisual } from '@module/visuals';
import { Fidelity } from '@/systems/uads/components/design-studio';

// A screen settled as a sketch, then finished in the product’s own parts. A pointer over it holds the line between the two.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <Fidelity />
    </Stage>
  );
}
