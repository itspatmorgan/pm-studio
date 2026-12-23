/** @studio-id 9y87mknahhxqccbz */
import { Frame, defineVisual } from '@module/visuals';
import { QueryCard } from '@/systems/uads/components/query-builder';

// The card the site ships on Work: the code over the builder, each pair lit in turn, resting clean.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', published: { at: 'itspatmorgan.com, on Home and Links' } });

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <QueryCard />
      </div>
    </Frame>
  );
}
