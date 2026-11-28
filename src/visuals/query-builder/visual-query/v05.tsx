/** @studio-id 3p6xg646pcxphn2w */
import { Frame, defineVisual } from '@module/visuals';
import { QuerySearchBlank } from '@/systems/website/components/query-builder';

// The empty search a person starts from.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'rejected', direction: 'Return to the card, closer in.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <QuerySearchBlank />
    </Frame>
  );
}
