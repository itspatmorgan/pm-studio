/** @studio-id 72kx0bkkzqq5vex0 */
import { Frame, defineVisual } from '@module/visuals';
import { DemoStart } from '@/systems/uads/components/case-study';
import { SublimeCard } from '@/systems/uads/components/sublime';

// v08's card on the new site's paper: the dotted sheet, square panels with a hairline, and the hatched shadow in place of the soft one.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', live: 'itspatmorgan.com (Home, Work and Links)' });

export default function View() {
  return (
    <Frame format={visual.format} className='bg-background'>
      <div className='absolute inset-0'>
        {/* Over and over, as on Work. */}
        <DemoStart.Provider value='loop'>
          <SublimeCard />
        </DemoStart.Provider>
      </div>
    </Frame>
  );
}
