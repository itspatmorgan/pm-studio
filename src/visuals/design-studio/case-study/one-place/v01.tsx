/** @studio-id e8eyptv9v6b5dgns */
import { Stage, defineVisual } from '@module/visuals';
import { GalleryGrowth } from '@/systems/website/components/studio-case';

// The case study's adoption slide, as a visual; its title is the slide's own headline.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <GalleryGrowth />
    </Stage>
  );
}
