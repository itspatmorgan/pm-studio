/** @studio-id z9v0rv2agnj18s8f */
import { Stage, defineVisual } from '@module/visuals';
import { Handoff } from '@/systems/uads/components/studio-case';

// The case study's handoff slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <Handoff />
    </Stage>
  );
}
