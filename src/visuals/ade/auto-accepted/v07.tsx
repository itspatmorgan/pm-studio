/** @studio-id 0xe0rw54502h08dn */
import { Frame, defineVisual } from '@module/visuals';
import { SublimeCard } from '@/systems/website/components/sublime';

// The card the site ships on Work: ADÉ's hub card, and in front the rule it writes, In Progress while it works, then
// Auto-Accepted at a 99% match after a 14-day hunt.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'selected' });

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <SublimeCard />
      </div>
    </Frame>
  );
}
