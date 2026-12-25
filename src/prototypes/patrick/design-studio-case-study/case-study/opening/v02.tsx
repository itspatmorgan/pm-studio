/** @studio-id 2s2g02fg8d686gyj */
import { Frame, defineVisual } from '@module/visuals';
import { StudioCard } from '@/systems/uads/components/design-studio';

// v01's card on the new site's paper: the dotted sheet, square panels with a hairline, and the whole artifact in view.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', live: 'itspatmorgan.com (Home, Work and Links)' });

export default function DesignStudioCard() {
  return (
    <Frame format={visual.format} className='bg-background'>
      <StudioCard size='card' />
    </Frame>
  );
}
