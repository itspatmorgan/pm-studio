/** @studio-id xb875tq0xpcnybd7 */
import { Frame, defineVisual } from '@module/visuals';
import { Crop } from '../_components/Crop';
import golden from '../assets/street-golden.webp';

// The sign and nothing else, as close as the card allows.
export const visual = defineVisual({ format: 'share-card', type: 'feature-art', direction: 'Better. Now show Lisbon behind it, as the lamps come on.' });

export default function ShareCard() {
  return (
    <Frame format={visual.format}>
      <div className="relative h-[630px] w-[1200px] overflow-hidden" role="img" aria-label="The street’s hand-painted tile sign, Rua dos Azulejos">
        <Crop src={golden} x={0} y={722} width={856} />
      </div>
    </Frame>
  );
}
