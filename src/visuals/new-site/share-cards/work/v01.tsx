/** @studio-id g3aaz71akwwdjjza */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { ShareCard } from '../../_components/ShareCard';

// Work's card: the compasses the page closes on.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/work' } });

export default function Version() {
  return <ShareCard path="/work" title="Work" line="14+ years moving between strategy, design, and code."><PassageDrawing of="compass" /></ShareCard>;
}
