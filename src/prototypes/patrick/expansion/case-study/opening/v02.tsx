/** @studio-id apjnc4hah4ap8sb1 */
import { Frame, defineVisual } from '@module/visuals';
import { ExpansionCard } from '@/systems/uads/components/expansion';

// v01's card on the new site's paper: the dotted sheet, square panels with a hairline, and the whole chart in view.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', live: 'itspatmorgan.com (Home and Work)' });

export default function Card() {
  return (
    <Frame format={visual.format} className='bg-background'>
      <ExpansionCard />
    </Frame>
  );
}
