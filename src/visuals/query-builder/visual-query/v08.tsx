/** @studio-id 9y87mknahhxqccbz */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The query card on the texture at its natural size: the card the site shows on Work.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'selected' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <QueryCard />
    </Frame>
  );
}
