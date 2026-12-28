/** @studio-id tfpbgnpqjckjzmbn */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// Writing's card, set as the page is now: the feathers the breeze has lifted, as the page closes.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/writing' });

export default function Version() {
  return (
    <PageCard path="/writing" title="Writing" line="Everything from my newsletter, Unknown Arts, on AI, design and systems thinking."><PassageDrawing of="breeze" /></PageCard>
  );
}
