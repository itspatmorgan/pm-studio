/** @studio-id mc4zgpykfa95hv00 */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// The Overview of a smaller prototype, with a colorful cover.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" screen="overviewWebsite" />;
}
