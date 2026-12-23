/** @studio-id qrwbrtbbw0nyj569 */
import { Stage, defineVisual } from '@module/visuals';
import { StudioRange } from '@/systems/uads/components/design-studio';

// The product page's slide on why Design Studio sits where it does.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 4, status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-landing bg-background'>
      <StudioRange />
    </Stage>
  );
}
