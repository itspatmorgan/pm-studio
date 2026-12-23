/** @studio-id ft34pahddcy1fkb8 */
import { Stage, defineVisual } from '@module/visuals';
import { StudioDocs } from '@/systems/uads/components/design-studio';

// The product page's context slide. Its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/design-studio' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-landing bg-background' inner='ds-square w-full'>
      <StudioDocs />
    </Stage>
  );
}
