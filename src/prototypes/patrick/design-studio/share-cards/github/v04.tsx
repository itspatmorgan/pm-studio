/** @studio-id emfehbx81xmfjcfn */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// The product on ink, with the thread behind it.
export const visual = defineVisual({ format: 'repository-card', alsoAt: ['share-card'], type: 'link-preview', status: 'selected' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" />;
}
