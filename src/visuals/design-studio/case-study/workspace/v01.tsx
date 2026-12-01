/** @studio-id xsnkm0d2tr9qphps */
import { Stage, defineVisual } from '@module/visuals';
import { Workspace } from '@/systems/website/components/studio-case';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <Workspace />
    </Stage>
  );
}
