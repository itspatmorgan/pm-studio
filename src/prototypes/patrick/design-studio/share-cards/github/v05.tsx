/** @studio-id q88sp76tqdewebgz */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// The product as wide as the card, under one line of words.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="under" />;
}
