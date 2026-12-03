/** @studio-id e57hq84hdh02zj3z */
import { Stage, defineVisual } from '@module/visuals';
import { StudioQuote } from '@/systems/website/components/studio-case';

// The quote between the scope and handoff slides, as a visual.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <StudioQuote />
    </Stage>
  );
}
