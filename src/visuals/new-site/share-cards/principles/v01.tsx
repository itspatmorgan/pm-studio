/** @studio-id 3t3m3rb5bcy3mvbc */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { ShareCard } from '../../_components/ShareCard';

// Principles' card: the binding, a feather for each of the fifty, as the page closes.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/principles' } });

export default function Version() {
  return <ShareCard path="/principles" title="50 principles for makers" size="text-[4.5rem] leading-[1]" line="Learned over a lifetime of creative work."><PassageDrawing of="binding" /></ShareCard>;
}
