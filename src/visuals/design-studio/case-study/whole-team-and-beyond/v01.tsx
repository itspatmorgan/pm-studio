/** @studio-id 743p1355mwwf48nw */
import { Stage, defineVisual } from '@module/visuals';
import { StudioLesson } from '@/systems/website/components/studio-case';

// The case study's lesson slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <StudioLesson />
    </Stage>
  );
}
