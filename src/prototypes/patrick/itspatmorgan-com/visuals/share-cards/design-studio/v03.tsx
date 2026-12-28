/** @studio-id rvkj1hdnmzpagnxb */
import { defineVisual } from '@module/visuals';
import { PatternGround } from '@/systems/uads/components/design-studio';
import { PageCard } from '../../_components/PageCard';

// Design Studio's card: its name, the headline its page opens with as its line, and the drawing beside that headline.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/design-studio' });

export default function Version() {
  return (
    <PageCard
      path="/design-studio"
      title="Design Studio"
      line="The open-source home for all your prototypes"
      panel="isolate w-[500px]"
    >
      <PatternGround pattern="harmonograph" seed={522} settings={{ weight: 0.6, ink: 0.85 }} />
    </PageCard>
  );
}
