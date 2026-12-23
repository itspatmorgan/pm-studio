/** @studio-id mkq0thtg17g7bwaa */
import { Stage, defineVisual } from '@module/visuals';
import { StudioSystems } from '@/systems/uads/components/design-studio';

// The product page's systems slide. Its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', published: { at: 'itspatmorgan.com/design-studio' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc ds-landing bg-background' inner='ds-square w-full'>
      <StudioSystems />
    </Stage>
  );
}
