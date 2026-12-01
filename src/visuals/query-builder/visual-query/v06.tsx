/** @studio-id pjky1wa3rdg8qt2t */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The query card a little closer, still on the flat background.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Almost. Put the texture back so it sits with the other Work cards.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='bg-muted'>
      <div className='absolute inset-0' style={{ transform: 'scale(1.1)', transformOrigin: 'center' }}>
        <QueryCard />
      </div>
    </Frame>
  );
}
