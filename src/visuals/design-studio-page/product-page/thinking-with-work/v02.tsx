/** @studio-id ar6z72tjxbjxrt2v */
import { Stage, defineVisual } from '@module/visuals';
import { Thinking } from '@/systems/uads/components/design-studio';

// The file and the page it makes, both at once. v01 took turns between them.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <Thinking />
    </Stage>
  );
}
