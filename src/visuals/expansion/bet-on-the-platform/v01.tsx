/** @studio-id vbnyj1ayd39954s1 */
import { Stage, defineVisual } from '@module/visuals';
import { ThreePieces } from '@/systems/website/components/expansion';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <ThreePieces />
    </Stage>
  );
}
