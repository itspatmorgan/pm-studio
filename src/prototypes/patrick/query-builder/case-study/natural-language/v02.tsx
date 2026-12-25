/** @studio-id 3ykpvg61tdfb29j8 */
import { Stage, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/uads/components/query-builder';

// The case study's today slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', still: 10.5, status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryNaturalLanguage />
    </Stage>
  );
}
