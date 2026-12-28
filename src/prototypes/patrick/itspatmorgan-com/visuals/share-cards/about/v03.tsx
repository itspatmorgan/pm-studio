/** @studio-id 5tz3w3y05nyhf648 */
import { defineVisual } from '@module/visuals';
import { Vane } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// About's card: the page's name, the headline it opens with as its line, and the feather under that.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/about' });

export default function Version() {
  return (
    <PageCard path="/about" title="About" line="I’m a product designer who took the long road.">
      {/* High enough that it leaves past the card's corner, as it leaves the page. */}
      <div className="absolute inset-x-0 top-24 [&>div]:m-0! [&>div]:h-[440px]!"><Vane /></div>
    </PageCard>
  );
}
