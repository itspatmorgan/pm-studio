/** @studio-id 37n3fmg8h7dj58mt */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The query card on the texture, pulled back.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Too much empty space around it. Back to its natural size.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0' style={{ transform: 'scale(0.8)', transformOrigin: 'center' }}>
        <QueryCard />
      </div>
    </Frame>
  );
}
