// The layout of a prototype: its navigation (which hides with the rail's toggle,
// or ⌘;) beside the open item. The route (router.tsx) passes in the prototype it loaded.
import { Outlet, useParams } from '@tanstack/react-router';
import type { Prototype } from '@/platform/app/data/types';
import PrototypeNav from '@/platform/modules/prototypes/viewer/PrototypeNav';

export default function PrototypeLayout({ proto }: { proto: Prototype }) {
  const params = useParams({ strict: false });
  // None on Overview or a module's page.
  const current = params.artifact ? proto.artifacts.find(item => item.studioId === params.artifact) : undefined;
  return (
    <div className='flex min-h-0 flex-1'>
      <PrototypeNav proto={proto} current={current} />
      <Outlet />
    </div>
  );
}
