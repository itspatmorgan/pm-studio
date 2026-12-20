/** @studio-id pp2tpjqxcjwarsqq */
import { defineVisual } from '@module/visuals';
import { Cast } from '@/systems/paper/components/hatch';
import { Print } from '../_components/Print';
import { Sheet } from '../_components/Sheet';
import close from '../_components/photos/close.jpg';

// A photo printed in the page's two inks, with all its tones, so it's on brand and still plainly him.
export const visual = defineVisual({ format: 'figure', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="relative mx-auto size-[500px]">
        <Cast hatch="cross" />
        <div className="relative size-full overflow-hidden border border-(--pen)"><Print src={close} alt="Patrick Morgan" className="size-full" /></div>
      </div>
    </Sheet>
  );
}
