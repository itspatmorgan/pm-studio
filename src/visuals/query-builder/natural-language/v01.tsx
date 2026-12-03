/** @studio-id e5gn1pkharbke9xp */
import { Stage, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/website/components/query-builder';

// The case study's today slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryNaturalLanguage />
    </Stage>
  );
}
