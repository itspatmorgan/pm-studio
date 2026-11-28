/** @studio-id 9y87mknahhxqccbz */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The card with more room around it.
export const visual = defineVisual({ format: 'board-card', family: 'project-card' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0' style={{ transform: 'scale(0.85)', transformOrigin: 'center' }}>
        <QueryCard />
      </div>
    </Frame>
  );
}
