/** @studio-id pjky1wa3rdg8qt2t */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The card closer in, cropped at the left so the query fills the frame.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Same crop with the plain-words version.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0' style={{ transform: 'scale(1.25)', transformOrigin: 'left center' }}>
        <QueryCard />
      </div>
    </Frame>
  );
}
