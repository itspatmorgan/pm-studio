/** @studio-id d30j7xf8g25pp3vq */
import { useSearchParams } from '@module/prototypes';
import { markFrom, PATRICK } from '@/systems/uads/components/pixel-field';
import { Bench } from './_components/bench';

// Pixel Mark: the workbench for his logo, for Design Studio's, and for any letter made by the same rule. Everything about how a mark is
// drawn is there to change, one part at a time or all together, and to see at work. The site's home page opens it over itself, on the
// mark that's up there.
export default function PixelMark() {
  return <Bench opensOn={markFrom(useSearchParams()) ?? PATRICK} />;
}
