/** @studio-id nteh3r2pb20261vq */
import { Stage, defineVisual } from '@module/visuals';
import { StudioAsk } from '@/systems/uads/components/design-studio';

// v01 opened on an empty studio. This one opens partway through the work, on a sketch about to become the real screen, in a square window drawn
// in hairlines like the rest of the site.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <StudioAsk start={2} plain />
    </Stage>
  );
}
