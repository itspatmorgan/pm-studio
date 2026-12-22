/** @studio-id p981k9rwegj8wjty */
import { Stage, defineVisual } from '@module/visuals';
import { OpenStudio } from '@/systems/uads/components/studio-case';

// The case study's rebuild slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <OpenStudio />
    </Stage>
  );
}
