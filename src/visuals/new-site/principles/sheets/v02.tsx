/** @studio-id j6cwcyg8xvfnxjk7 */
import { defineVisual } from '@module/visuals';
import { PrincipleSheet, principles } from '@/systems/uads/components/principle-drawing';
import { Sheet } from '../../_components/Sheet';

// One, as large as the figure, in the moments from before to after.
export const visual = defineVisual({ format: 'figure-wide', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption={principles[10].title}>
      <div className="grid grid-cols-[1fr_2.1fr] gap-5">
        <div className="grid gap-5">
          {[0, 0.45].map(t => <div key={t} className="grid h-[230px] place-items-center border border-foreground/20 text-(--pen)"><PrincipleSheet i={10} t={t} className="w-[260px]" /></div>)}
        </div>
        <div className="grid place-items-center border border-foreground/20 text-(--pen)"><PrincipleSheet i={10} t={1} className="w-[560px]" /></div>
      </div>
    </Sheet>
  );
}
