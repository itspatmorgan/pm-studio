/** @studio-id vqrdn0n7wjhswkvq */
import { defineVisual } from '@module/visuals';
import { Cast } from '@/systems/uads/components/hatch';
import { Sheet } from '../../_components/Sheet';
import { close } from '@/systems/uads/components/portrait';

// The photo, as it was taken. The shadow alone is drawn, so it sits in the page without being changed by it.
export const visual = defineVisual({ format: 'figure', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="relative mx-auto size-[500px]">
        <Cast hatch="cross" />
        <img src={close} alt="Patrick Morgan" className="relative block size-full border border-(--pen) object-cover" />
      </div>
    </Sheet>
  );
}
