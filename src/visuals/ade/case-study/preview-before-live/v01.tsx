/** @studio-id kqsfhhasrj68d8bx */
import { Stage, defineVisual } from '@module/visuals';
import { AutoAccepted } from '@/systems/uads/components/sublime';

// The case study's evidence slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/sublime-agents' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sb bg-background'>
      <AutoAccepted />
    </Stage>
  );
}
