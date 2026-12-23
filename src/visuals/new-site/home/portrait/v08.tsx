/** @studio-id mnzh536s4bry3ynp */
import { defineVisual } from '@module/visuals';
import { Cast } from '@/systems/uads/components/hatch';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { Sheet } from '../../_components/Sheet';

// The print and the cutout as one: him in the page's two inks, who turns into himself in color.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com and /links' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="relative mx-auto size-[500px]">
        <Cast hatch="cross" />
        <div className="relative border border-(--pen)"><PrintedPortrait alt="Patrick Morgan" className="aspect-square" /></div>
      </div>
    </Sheet>
  );
}
