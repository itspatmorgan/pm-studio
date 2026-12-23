/** @studio-id ncag8gd99hg1z9xn */
import { defineVisual } from '@module/visuals';
import { CompassV02 } from '../../_components/compass-v02';
import { Sheet } from '../../_components/Sheet';

// Closes Work: the compass, one arm still while the other draws a circle over the plan. Drawn as it was, from a copy.
export const visual = defineVisual({
  format: 'figure-wide',
  type: 'interactive-graphic',
  direction: 'The knot flips to the other side partway round, which reads as a bug. It should turn smoothly all the way, and the joint can flex.',
});

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Two iron arms joined at one knot: while one stands still, the other draws a circle">
      <div className="relative h-[480px]"><CompassV02 /></div>
    </Sheet>
  );
}
