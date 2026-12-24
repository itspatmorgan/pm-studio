/** @studio-id t221sfyemk4fwvzj */
import { defineVisual } from '@module/visuals';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { PageCard } from '../../_components/PageCard';

// Links' card, for the bios, set as the page is now: the portrait the page opens with.
export const visual = defineVisual({ format: 'share-card', type: 'link-preview', status: 'selected' });

export default function Version() {
  return (
    <PageCard path="/links" title="Patrick Morgan" size="text-[5.25rem]" line={<>Designing at Sublime.<br />Writing Unknown Arts.<br />Building Design Studio.</>} panel="w-[630px] bg-(--stock)">
      <PrintedPortrait alt="" className="size-full" />
    </PageCard>
  );
}
