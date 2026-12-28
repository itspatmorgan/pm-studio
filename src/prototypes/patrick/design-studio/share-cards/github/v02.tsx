/** @studio-id frc9r30tbdw96y42 */
import { defineVisual, useFormat } from '@module/visuals';
import { RepositoryCard } from '../../_components/RepositoryCard';

// The same card at night, for a dark placement: the mark in sand, with the thread in brown.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <RepositoryCard format={useFormat(visual)} on="night" />;
}
