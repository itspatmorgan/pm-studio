/** @studio-id 9cvtjf24nmb3a0jj */
import { defineVisual } from '@module/visuals';
import { patrick, Portrait } from '@/systems/uads/components/portrait';
import { Sheet } from '../../_components/Sheet';

// The hatch alone, on the page’s paper, standing on a line.
export const visual = defineVisual({ format: 'figure', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto size-[600px] border-b border-(--pen) text-(--pen)"><Portrait src={patrick} alt="Patrick Morgan" className="size-full" /></div>
    </Sheet>
  );
}
