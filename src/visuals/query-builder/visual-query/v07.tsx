/** @studio-id 37n3fmg8h7dj58mt */
import { Frame, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/website/components/query-builder';

// Plain words, closer in.
export const visual = defineVisual({ format: 'board-card', family: 'project-card' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0' style={{ transform: 'scale(1.15)', transformOrigin: 'center' }}>
        <QueryNaturalLanguage />
      </div>
    </Frame>
  );
}
