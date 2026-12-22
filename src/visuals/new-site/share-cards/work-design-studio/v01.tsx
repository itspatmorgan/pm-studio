/** @studio-id sj5mmad6hg07stbs */
import { defineVisual } from '@module/visuals';
import { Product } from '@/systems/uads/components/work-card';
import { caseStudy } from '../../_components/case-studies';
import { ShareCard } from '../../_components/ShareCard';

// The design-studio case study's card: its title and line, and the product, as its card on Work shows it.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', live: 'the link preview for itspatmorgan.com/work/design-studio' });

const { title, company } = caseStudy('design-studio');

export default function Version() {
  return (
    <ShareCard path="/work/design-studio" title={title} size="text-[3.375rem] leading-[1.05]" line={company} panel="w-[560px] texture-bg">
      <div className="absolute inset-x-0 top-1/2 aspect-[16/9] -translate-y-1/2"><Product of="design-studio" /></div>
    </ShareCard>
  );
}
