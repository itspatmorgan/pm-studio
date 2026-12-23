/** @studio-id cj07256n1sktgxrx */
import { Stage, defineVisual } from '@module/visuals';
import { JobReview } from '@/systems/uads/components/sublime/published';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', published: { at: 'itspatmorgan.com/work/sublime-agents', on: '2026-12-21' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sb bg-background'>
      <JobReview />
    </Stage>
  );
}
