/** @studio-id gk7aafyjzhzrnc39 */
import { Stage, defineVisual } from '@module/visuals';
import { StudioRange } from '@/systems/uads/components/design-studio';

// The case study's bet slide, whole: its headline and line above the range, since the range alone is a thin strip.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <section className='cs-slide'>
        <h2>AI prototypes were isolated, and product code too heavy</h2>
        <p>Design Studio is the middle ground. It uses the product’s real components and rules, so designs look real, but lives in its own repo, so trying ideas stays fast.</p>
        <StudioRange />
      </section>
    </Stage>
  );
}
