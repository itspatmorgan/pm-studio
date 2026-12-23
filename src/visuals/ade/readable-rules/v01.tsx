/** @studio-id wwp6gvvzdx2rtb41 */
import { Stage, defineVisual } from '@module/visuals';
import { TourHost } from '@/systems/uads/components/case-study';
import { JobReview } from '@/systems/uads/components/sublime';

// The case study's bet slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' steps={TourHost.Provider} className='cs-page sb bg-background'>
      <JobReview />
    </Stage>
  );
}
