/** @studio-id wxsdntfj6f1swd72 */
import { defineVisual } from '@module/visuals';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { ShareCard } from '../../../_components/ShareCard';

// Links' own card, for the bios: the portrait the page opens with. Links now shows Home's card (share-cards/home).
export const visual = defineVisual({ format: 'share-card', type: 'link-preview', live: 'the link preview for itspatmorgan.com/links' });

export default function Version() {
  return (
    <ShareCard path="/links" title="Patrick Morgan" size="text-[5.25rem] leading-[0.95]" line="Designing at Sublime. Writing Unknown Arts. Building Design Studio." panel="w-[630px] bg-(--stock)">
      <PrintedPortrait alt="" className="size-full" />
    </ShareCard>
  );
}
