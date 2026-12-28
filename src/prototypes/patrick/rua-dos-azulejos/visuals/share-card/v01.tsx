/** @studio-id h0qxs75bkxe5dcaf */
import { Frame, defineVisual } from '@module/visuals';
import prototype from '../assets/street-prototype.jpg';

// The picture shown when a link to Rua dos Azulejos is shared. The first round is the quickest one: the prototype as it opens.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', direction: 'This share card looks like a screenshot. Show the tile sign up close.' });

export default function ShareCard() {
  return (
    <Frame format={visual.format}>
      <img src={prototype} alt="Rua dos Azulejos as it opens, with its buttons over the houses" draggable={false} className="block h-[630px] w-[1200px] max-w-none" />
    </Frame>
  );
}
