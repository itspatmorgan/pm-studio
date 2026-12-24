/** @studio-id 480m4j58ay9j2tch */
import { Stage, defineVisual } from '@module/visuals';
import { OneLink } from '@/systems/uads/components/design-studio';

// v01’s three steps, drawn close: the ask, the link it comes back with, and the Studio the link opens.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <OneLink />
    </Stage>
  );
}
