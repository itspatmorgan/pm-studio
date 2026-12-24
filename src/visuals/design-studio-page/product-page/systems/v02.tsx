/** @studio-id gtwvpkg426va1mtw */
import { Stage, defineVisual } from '@module/visuals';
import { Systems } from '@/systems/uads/components/design-studio';

// Near enough to see what a system changes: its type and its button, and the screen it builds. v01 showed the whole window and dimmed most of it.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-figures bg-background'>
      <Systems />
    </Stage>
  );
}
