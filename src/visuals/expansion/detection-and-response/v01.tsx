/** @studio-id j6x20r5hw7zjde6a */
import { Stage, defineVisual } from '@module/visuals';
import { SignalChain } from '@/systems/website/components/expansion';

// The case study's response slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page xp bg-background'>
      <SignalChain />
    </Stage>
  );
}
