/** @studio-id 51f6pfvxr637c974 */
import { Stage, defineVisual } from '@module/visuals';
import { AdeJobs } from '@/systems/uads/components/sublime/published';

// The case study's outcome slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', published: { at: 'itspatmorgan.com/work/sublime-agents', on: '2026-12-21' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sb bg-background'>
      <AdeJobs />
    </Stage>
  );
}
