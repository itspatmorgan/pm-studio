/** @studio-id mag3e96t479z4myw */
import { Stage, defineVisual } from '@module/visuals';
import { Kits } from '@/systems/uads/components/expansion';

// The case study's outcome slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <Kits />
    </Stage>
  );
}
