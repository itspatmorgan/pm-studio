/** @studio-id 64249sj9et5wtkyp */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { ShareCard } from '../../_components/ShareCard';

// About's card: the islands behind them, which close the letter.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/about' } });

export default function Version() {
  return <ShareCard path="/about" title="About" line="I’m a software designer who took the long road."><PassageDrawing of="away" /></ShareCard>;
}
