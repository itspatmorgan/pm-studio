/** @studio-id 2593n30n6he01d8q */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// v06 with the product page's headline under the name.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview', status: 'selected' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" screen="inbox" line={<>The open‑source home<br />for all your prototypes</>} />;
}
