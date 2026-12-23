/** @studio-id 6bxternk4dfakd0r */
import { Frame, defineVisual } from '@module/visuals';
import { ExpansionCard } from '@/systems/uads/components/expansion';

// The case study's Work card visual, featured on the board.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', published: { at: 'itspatmorgan.com, on Home' } });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <ExpansionCard />
    </Frame>
  );
}
