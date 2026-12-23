/** @studio-id e57hq84hdh02zj3z */
import { Stage, defineVisual } from '@module/visuals';
import StudioQuote from '../../../_components/StudioQuote';

// The quote between the scope and handoff slides, as a visual.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', direction: 'The site now sets this in Paper, as its own parts do. Draw it that way, from UADS.' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <StudioQuote />
    </Stage>
  );
}
