/** @studio-id q5ae1gxddy4e0yc2 */
import { Stage, defineVisual } from '@module/visuals';
import { TourHost } from '@/systems/uads/components/case-study';
import { HeroRule } from '@/systems/uads/components/sublime';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' steps={TourHost.Provider} className='cs-page sb bg-background'>
      <HeroRule />
    </Stage>
  );
}
