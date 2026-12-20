/** @studio-id h0qxs75bkxe5dcaf */
import { Frame, defineVisual } from '@module/visuals';
import prototype from '../assets/street-prototype.jpg';

// The picture shown when the street's link is shared. The first round is the quickest one: the prototype as it opens.
export const visual = defineVisual({ format: 'share-card', type: 'feature-art', direction: 'This looks like a screenshot. Just show the street sign.' });

export default function ShareCard() {
  return (
    <Frame format={visual.format}>
      <img src={prototype} alt="Rua dos Azulejos as it opens, with its buttons over the street" draggable={false} className="block h-[630px] w-[1200px] max-w-none" />
    </Frame>
  );
}
