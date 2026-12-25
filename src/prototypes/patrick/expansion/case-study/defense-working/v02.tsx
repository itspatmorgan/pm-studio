/** @studio-id fdapkb1w9hx396k8 */
import { Stage, defineVisual } from '@module/visuals';
import { Dashboards } from '@/systems/uads/components/expansion';

// The case study's monitoring slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <Dashboards />
    </Stage>
  );
}
