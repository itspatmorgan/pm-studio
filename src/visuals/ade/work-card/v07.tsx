/** @studio-id ghn3bnazj4an9j5k */
import { Frame, defineVisual } from '@module/visuals';
import { SublimeCard } from '@/systems/uads/components/sublime/published';

// The card the site ships on Work: ADÉ's hub card, and in front the rule it writes, In Progress while it works, then
// Auto-Accepted at a 99% match after a 14-day hunt.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', published: { at: 'itspatmorgan.com/work', on: '2026-12-21' } });

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <SublimeCard />
      </div>
    </Frame>
  );
}
