/** @studio-id x9reqgeqkr1ge4hg */
import { defineVisual } from '@module/visuals';
import { FirstFeather } from '@/systems/uads/components/first-feather';
import { serif } from '@/systems/uads/components/type';
import { Sheet } from '../../_components/Sheet';

// What opens the home page now: the plan’s cells leave it and become a feather. Only the feather
// is in the picture, with the plan above it left out. The plan as it opened the page before is v01.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="A feather, made of the cells of a plan">
      <div className="relative h-[500px] overflow-hidden"><div className="absolute inset-x-0 bottom-0"><FirstFeather at={1}>
        <p className={`${serif} max-w-[24ch] px-10 text-[3.25rem] leading-[1.08] tracking-[-0.015em] italic`}>He sets his mind to unknown arts, and alters nature.</p>
      </FirstFeather></div></div>
    </Sheet>
  );
}
