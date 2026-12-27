/** @studio-id frc9r30tbdw96y42 */
import { defineVisual } from '@module/visuals';
import { RepositoryCard } from '../../_components/RepositoryCard';

// The same card at night: the mark in sand, with the thread in brown.
export const visual = defineVisual({ format: 'repository-card', type: 'link-preview' });

export default function Version() {
  return <RepositoryCard on="night" />;
}
