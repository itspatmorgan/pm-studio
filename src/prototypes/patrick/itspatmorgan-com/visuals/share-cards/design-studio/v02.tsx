/** @studio-id 1rf3qsmcgztk9w2m */
import { defineVisual } from '@module/visuals';
import { PatternGround } from '@/systems/uads/components/design-studio';
import { PageCard } from '../../_components/PageCard';

// Design Studio's card: its name, what it is, and the drawing its page opens with. The words get more room than on the others, so each keeps to its line.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/design-studio' });

export default function Version() {
  return (
    <PageCard
      path="/design-studio"
      title="Design Studio"
      line="An open-source prototype sandbox for designers and product managers who build with agents."
      panel="isolate w-[500px]"
    >
      <PatternGround pattern="harmonograph" seed={522} settings={{ weight: 0.6, ink: 0.85 }} />
    </PageCard>
  );
}
