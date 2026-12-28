/** @studio-id emfehbx81xmfjcfn */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// The product on ink, with the thread behind it.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" />;
}
