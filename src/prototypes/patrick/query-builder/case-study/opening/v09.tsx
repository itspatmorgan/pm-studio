/** @studio-id mwqa8zwz2ypnmkjr */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/uads/components/query-builder';

// v08's card on the new site's paper: the dotted sheet, square panels with a hairline, and the whole builder in view.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', live: 'itspatmorgan.com (Home, Work and Links)' });

export default function View() {
  return (
    <Frame format={visual.format} className='bg-background'>
      <div className='absolute inset-0'>
        <QueryCard />
      </div>
    </Frame>
  );
}
