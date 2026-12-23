/** @studio-id n7gd8ab0wz85txps */
import { Stage, defineVisual } from '@module/visuals';
import { AutoAccepted } from '@/systems/uads/components/sublime/published';

// The case study's evidence slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', published: { at: 'itspatmorgan.com/work/sublime-agents', on: '2026-12-21' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sb bg-background'>
      <AutoAccepted />
    </Stage>
  );
}
