/** @studio-id ha9kpra7nmxpsj45 */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// A prototype open in the studio, with its navigation.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview', status: 'selected' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" screen="inbox" />;
}
