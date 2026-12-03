/** @studio-id wwfvg5y0xhzy9jyt */
import { Stage, defineVisual } from '@module/visuals';
import { FigmaFlow } from '@/systems/website/components/query-builder';

// The case study's relationships slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <FigmaFlow sequence='direction' />
    </Stage>
  );
}
