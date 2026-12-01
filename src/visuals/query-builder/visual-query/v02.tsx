/** @studio-id kj9ymktam1p58j9p */
import { Frame, defineVisual } from '@module/visuals';
import { QuerySearchBlank } from '@/systems/website/components/query-builder';

// The empty search a person starts from.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'rejected', direction: 'Nothing’s happening yet. Start from the question a person has.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0 flex items-center px-8' style={{ transform: 'scale(1.5)', transformOrigin: 'center' }}>
        <div className='w-full'>
          <QuerySearchBlank />
        </div>
      </div>
    </Frame>
  );
}
