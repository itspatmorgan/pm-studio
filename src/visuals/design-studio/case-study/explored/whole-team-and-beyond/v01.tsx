/** @studio-id 743p1355mwwf48nw */
import { Stage, defineVisual } from '@module/visuals';
import StudioLesson from '../../../_components/StudioLesson';

// The case study's lesson slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', direction: 'The site now sets this in Paper, as its own parts do. Draw it that way, from UADS.' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <StudioLesson />
    </Stage>
  );
}
