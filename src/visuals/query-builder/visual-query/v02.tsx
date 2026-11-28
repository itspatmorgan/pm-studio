/** @studio-id kj9ymktam1p58j9p */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/website/components/query-builder';

// Plain surface: the card on a flat background instead of the texture.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'rejected', direction: 'Too flat. Show the query a different way.' });

export default function Card() {
  return (
    <Frame format={visual.format} className='bg-muted'>
      <QueryCard />
    </Frame>
  );
}
