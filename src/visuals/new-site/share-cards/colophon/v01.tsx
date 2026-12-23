/** @studio-id nn2smgg34jdba2z5 */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { ShareCard } from '../../_components/ShareCard';

// The colophon's card: the quill, since it's about how the site is made.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/colophon' } });

export default function Version() {
  return <ShareCard path="/colophon" title="Colophon" line="What this site is made of and how it gets built."><PassageDrawing of="quill" /></ShareCard>;
}
