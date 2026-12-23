/** @studio-id 298xa4g8qb404mry */
import { defineVisual } from '@module/visuals';
import { Product } from '@/systems/uads/components/work-card';
import { ShareCard } from '../../_components/ShareCard';

// Design Studio's card: the product's own headline, and the product.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/design-studio' } });

export default function Version() {
  return (
    <ShareCard path="/design-studio" title={<>Design with intent.<br />Build with an agent.</>} size="text-[4rem] leading-[1.02]" line="An open-source prototype sandbox for designers and product managers who build with agents." panel="w-[560px] texture-bg">
      <div className="absolute inset-x-0 top-1/2 aspect-[16/9] -translate-y-1/2"><Product of="design-studio" /></div>
    </ShareCard>
  );
}
