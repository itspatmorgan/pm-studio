/** @studio-id 570gr9bmdk05kgrr */
import { Frame, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/website/components/query-builder';

// The question in plain words, before the builder turns it into a query.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Right start, but the builder is the story. Show the query it makes.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0 flex items-center px-8' style={{ transform: 'scale(1.5)', transformOrigin: 'center' }}>
        <div className='w-full'>
          <QueryNaturalLanguage />
        </div>
      </div>
    </Frame>
  );
}
