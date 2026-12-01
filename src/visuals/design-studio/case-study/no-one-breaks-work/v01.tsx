/** @studio-id rd3g4v7ss6n5bqbw */
import { Stage, defineVisual } from '@module/visuals';
import { ScopeCheck } from '@/systems/website/components/studio-case';

// The case study's scope slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <ScopeCheck />
    </Stage>
  );
}
