/** @studio-id rg0wej5qt0abax6e */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// The query card on a flat background: a first pass at the Work card.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Reads like a screenshot. Show what a person does with it.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='bg-muted'>
      <QueryCard />
    </Frame>
  );
}
