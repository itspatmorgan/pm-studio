/** @studio-id v9x628fv3qmd6a10 */
import { Stage, defineVisual } from '@module/visuals';
import { Dashboards } from '@/systems/uads/components/expansion';

// The case study's monitoring slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <Dashboards />
    </Stage>
  );
}
