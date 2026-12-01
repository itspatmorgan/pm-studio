/** @studio-id 996qzxjargqh1abh */
import { Frame, defineVisual } from '@module/visuals';
import { QuerySentence } from '@/systems/website/components/query-builder';

// The query read back as a sentence.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Closer. Show the structured query itself, not the read-back.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0 flex items-center px-8' style={{ transform: 'scale(1.15)', transformOrigin: 'center' }}>
        <div className='w-full'>
          <QuerySentence />
        </div>
      </div>
    </Frame>
  );
}
