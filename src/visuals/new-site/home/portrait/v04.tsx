/** @studio-id pp2tpjqxcjwarsqq */
import { defineVisual } from '@module/visuals';
import { Cast } from '@/systems/uads/components/hatch';
import { close, Print } from '@/systems/uads/components/portrait';
import { Sheet } from '../../_components/Sheet';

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
