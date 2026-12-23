/** @studio-id jnez77cve3mg9h7c */
import { defineVisual } from '@module/visuals';
import { Sheet } from '../../_components/Sheet';
import { cutout } from '@/systems/uads/components/portrait';

// The photo in its own color, cut out and set on a sheet of sand.
export const visual = defineVisual({ format: 'figure', type: 'page-figure' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto size-[500px] overflow-hidden bg-(--stock)"><img src={cutout} alt="Patrick Morgan" className="block size-full object-cover" /></div>
    </Sheet>
  );
}
