/** @studio-id a9kb44cpqveq1ady */
import { defineVisual } from '@module/visuals';
import { Vane } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// About's card: the title it opens with now, and the feather under it.
export const visual = defineVisual({ format: 'share-card', type: 'link-preview', status: 'selected' });

export default function Version() {
  return (
    <PageCard path="/about" title="I’m a software designer who took the long road." size="text-[3.75rem] text-balance" line="Before design I was a brand strategist and a software engineer.">
      {/* High enough that it leaves past the card's corner, as it leaves the page. */}
      <div className="absolute inset-x-0 top-24 [&>div]:m-0! [&>div]:h-[440px]!"><Vane /></div>
    </PageCard>
  );
}
