/** @studio-id z8q472t5mxstzc7w */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// Principles' card, set as the page is now: the binding, a feather for each of the fifty, as the page closes.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/principles' });

export default function Version() {
  return (
    <PageCard path="/principles" title="50 principles for makers" size="text-[4.5rem]" line="Learned over a lifetime of creative work."><div className="absolute inset-x-8 inset-y-0"><PassageDrawing of="binding" /></div></PageCard>
  );
}
