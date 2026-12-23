/** @studio-id c6at04hwn7v4rt5e */
import { defineVisual } from '@module/visuals';
import { Print } from '@/systems/uads/components/portrait';
import { Sheet } from '../../_components/Sheet';
import room from '../../_components/photos/room.jpg';

// The whole room, printed in the page's two inks.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'rejected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto size-[600px] overflow-hidden border border-(--pen)"><Print src={room} alt="Patrick Morgan on the sofa in his living room" className="size-full" /></div>
    </Sheet>
  );
}
