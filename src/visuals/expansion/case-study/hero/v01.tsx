/** @studio-id fv3zeayps40ddyv6 */
import { Stage, defineVisual } from '@module/visuals';
import { HeroBotSignals } from '@/systems/uads/components/expansion/published';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <HeroBotSignals />
    </Stage>
  );
}
