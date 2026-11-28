/** @studio-id 996qzxjargqh1abh */
import { Frame, defineVisual } from '@module/visuals';
import { QueryNaturalLanguage } from '@/systems/website/components/query-builder';

// Asking in plain words, before the builder turns it into a query.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Go back a step: the empty search.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <QueryNaturalLanguage />
    </Frame>
  );
}
