/** @studio-id g7yt8g8paema62dm */
import { Frame, defineVisual } from '@module/visuals';
import { Crop } from '../_components/Crop';
import dusk from '../assets/street-dusk.webp';
import golden from '../assets/street-golden.webp';

// The same sign where it hangs: Lisbon over the wall after sunset, and the first lamp lit beside it. The lamp's light on the
// sign is the late sun's picture, let through where the lamp would reach.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', live: 'the link preview of Rua dos Azulejos', note: 'Better. Now show Lisbon behind it, as the lamps come on.' });

const WHERE = { x: 0, y: 420, width: 1420 };
const LAMP = 'radial-gradient(ellipse 1300px 760px at 950px 840px, rgb(0 0 0), rgb(0 0 0 / 0.7) 45%, transparent 100%)';

export default function ShareCard() {
  return (
    <Frame format={visual.format}>
      <div className="relative h-[630px] w-[1200px] overflow-hidden" role="img" aria-label="The tile sign of Rua dos Azulejos at dusk, lit by a lamp, with Lisbon’s lights behind it">
        <Crop src={dusk} {...WHERE} />
        <Crop src={golden} {...WHERE} style={{ maskImage: LAMP, filter: 'brightness(1.14)', clipPath: 'polygon(0 757px, 858px 757px, 858px 1160px, 0 1160px)' }} />
      </div>
    </Frame>
  );
}
