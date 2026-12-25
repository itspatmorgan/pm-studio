/** @studio-id 02tx8cbpjqp0c4bx */
import { Stage, defineVisual } from '@module/visuals';
import { FigmaFlow } from '@/systems/uads/components/query-builder';

// The case study's relationships slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <FigmaFlow sequence='direction' />
    </Stage>
  );
}
