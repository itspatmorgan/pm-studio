/** @studio-id 6bxternk4dfakd0r */
import { Frame, defineVisual } from '@module/visuals';
import { ExpansionCard } from '@/systems/website/components/expansion';

// The case study's Work card visual, featured on the board.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'selected' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <ExpansionCard />
    </Frame>
  );
}
