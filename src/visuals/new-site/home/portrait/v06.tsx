/** @studio-id 3nhnybd5ekb69tq8 */
import { defineVisual } from '@module/visuals';
import { Sheet } from '../../_components/Sheet';
import room from '../../_components/photos/room.jpg';

// The whole room, as it was taken: the guitar, the blanket and the wall of friends say more than a face does.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'rejected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <img src={room} alt="Patrick Morgan on the sofa in his living room" className="mx-auto block size-[600px] border border-(--pen) object-cover" />
    </Sheet>
  );
}
