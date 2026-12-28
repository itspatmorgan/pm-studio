/** @studio-id gfwt8dy8p4st5p3h */
import { defineVisual, useFormat } from '@module/visuals';
import { RepositoryCard } from '../../_components/RepositoryCard';

// The mark in ink on the page's paper, with the thread in sand.
export const visual = defineVisual({ format: 'repository-preview', alsoAt: ['link-preview'], type: 'link-preview' });

export default function Version() {
  return <RepositoryCard format={useFormat(visual)} on="paper" />;
}
