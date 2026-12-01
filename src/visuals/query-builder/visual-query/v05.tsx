/** @studio-id 3p6xg646pcxphn2w */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The query card, cropped in from the left.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'rejected', direction: 'Too tight: the filter row is cut off. Pull back.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0' style={{ transform: 'scale(1.3)', transformOrigin: 'left center' }}>
        <QueryCard />
      </div>
    </Frame>
  );
}
