/** @studio-id ks5z83sk36f8w3sm */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// The colophon's card, set as the page is now: the quill, since it's about how the site is made.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/colophon' });

export default function Version() {
  return (
    <PageCard path="/colophon" title="Colophon" line="What this site is made of and how it gets built."><div className="absolute inset-x-8 inset-y-0"><PassageDrawing of="quill" /></div></PageCard>
  );
}
