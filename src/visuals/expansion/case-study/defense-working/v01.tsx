/** @studio-id v9x628fv3qmd6a10 */
import { Stage, defineVisual } from '@module/visuals';
import { Dashboards } from '@/systems/uads/components/expansion/published';

// The case study's monitoring slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <Dashboards />
    </Stage>
  );
}
