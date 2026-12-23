/** @studio-id t0frgw43r0ewc9y4 */
import { Stage, defineVisual } from '@module/visuals';
import { HeroRule } from '@/systems/uads/components/sublime/published';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', published: { at: 'itspatmorgan.com/work/sublime-agents', on: '2026-12-21' } });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sb bg-background'>
      <HeroRule />
    </Stage>
  );
}
