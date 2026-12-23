/** @studio-id czamjwdh0rcwa7vp */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { ShareCard } from '../../_components/ShareCard';

// Writing's card: the feathers the breeze has lifted, as the page closes.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com/writing' } });

export default function Version() {
  return <ShareCard path="/writing" title="Writing" line="Everything from my newsletter, Unknown Arts, on AI, design and systems thinking."><PassageDrawing of="breeze" /></ShareCard>;
}
