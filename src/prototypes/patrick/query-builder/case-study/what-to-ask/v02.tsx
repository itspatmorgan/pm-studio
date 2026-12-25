/** @studio-id asqyg7p0qapcm7fv */
import { Stage, defineVisual } from '@module/visuals';
import { FigmaFlow } from '@/systems/uads/components/query-builder';

// The case study's explore slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <FigmaFlow sequence='select' />
    </Stage>
  );
}
