/** @studio-id 77qrtks11fna5swq */
import { Stage, defineVisual } from '@module/visuals';
import { Workspace } from '@/systems/uads/components/studio-case';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', type: 'product-scene', status: 'selected', live: 'itspatmorgan.com/work' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <Workspace />
    </Stage>
  );
}
