/** @studio-id 7fz9b433wn57aqnj */
import { Frame, defineVisual } from '@module/visuals';
import { StudioCard } from '@/systems/uads/components/design-studio';

// Design Studio's Work card visual, featured on the board.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', published: { at: 'itspatmorgan.com, on Home and Links' } });

export default function DesignStudioCard() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <StudioCard size='card' />
    </Frame>
  );
}
