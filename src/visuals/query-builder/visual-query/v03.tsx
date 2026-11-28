/** @studio-id 570gr9bmdk05kgrr */
import { Frame, defineVisual } from '@module/visuals';
import { QuerySentence } from '@/systems/website/components/query-builder';

// The query as a sentence, the way the builder reads it back.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Start from what a person types instead.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <QuerySentence />
    </Frame>
  );
}
