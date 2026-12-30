/** @studio-id 0xe0rw54502h08dn */
import { Frame, defineVisual } from '@module/visuals';
import { DemoStart } from '@/systems/uads/components/case-study';
import { SublimeCard } from '@/systems/uads/components/work-card/published';

// The card the site shipped on Work before its redesign: ADÉ's hub card, and in front the rule it writes, In Progress while it works, then
// Auto-Accepted at a 99% match after a 14-day hunt.
export const visual = defineVisual({ format: 'card', type: 'project-card', note: 'Inset it from the sides so ADÉ’s card reads behind it, and let it play: In Progress while ADÉ works, then Auto-Accepted.' });

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        {/* Over and over, as on Work. */}
        <DemoStart.Provider value='loop'>
          <SublimeCard />
        </DemoStart.Provider>
      </div>
    </Frame>
  );
}
