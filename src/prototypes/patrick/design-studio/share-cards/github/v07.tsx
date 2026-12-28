/** @studio-id 4srh43d7sz632n58 */
import { defineVisual, useFormat } from '@module/visuals';
import { ProductCard } from '../../_components/ProductCard';

// A prototype's Overview, with everything in it beside the navigation.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <ProductCard format={useFormat(visual)} layout="thread" screen="overviewApp" />;
}
