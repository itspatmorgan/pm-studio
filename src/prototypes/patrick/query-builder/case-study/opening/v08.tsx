/** @studio-id 9y87mknahhxqccbz */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/uads/components/work-card/published';

// The card the site shipped on Work before its redesign: the code over the builder, each pair lit in turn, resting clean.
export const visual = defineVisual({ format: 'card', type: 'project-card', note: 'All lit at once is noise. Light one pair at a time, then rest clean.' });

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <QueryCard />
      </div>
    </Frame>
  );
}
