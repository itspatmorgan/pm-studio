/** @studio-id vbnyj1ayd39954s1 */
import { Stage, defineVisual } from '@module/visuals';
import { ThreePieces } from '@/systems/uads/components/expansion';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/work' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <ThreePieces />
    </Stage>
  );
}
