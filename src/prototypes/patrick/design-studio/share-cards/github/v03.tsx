/** @studio-id jkbgy1pcynv6xryp */
import { defineVisual } from '@module/visuals';
import { RepositoryCard } from '../../_components/RepositoryCard';

// The same card on sand, the brand's second stock.
export const visual = defineVisual({ format: 'repository-preview', type: 'link-preview' });

export default function Version() {
  return <RepositoryCard on="sand" />;
}
