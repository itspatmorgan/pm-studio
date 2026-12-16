// The layout of a prototype, or of the system content: its navigation (which hides with the rail's toggle,
// or ⌘;) beside the open item. The route (router.tsx) passes in the prototype it loaded.
import { Outlet, useParams, useRouterState } from '@tanstack/react-router';
import { findArtifact, firstArtifact } from '@/platform/app/data/manifest';
import type { Prototype } from '@/platform/app/data/types';
import PrototypeNav from '@/platform/modules/prototypes/viewer/PrototypeNav';
import { itemTypeExtension } from '@/platform/app/extensions';
import { useFrame } from '@/platform/app/shell/frame';

export default function PrototypeLayout({ proto }: { proto: Prototype }) {
  const params = useParams({ strict: false });
  const openPath = useRouterState({
    select: state => (state.matches.at(-1)?.loaderData as { artifactPath?: string } | undefined)?.artifactPath,
  });
  // The index keeps the currently displayed artifact during an order update.
  // A section with a landing (ModuleApp.itemType) shows it at the item's own address, with nothing in it open yet.
  // The item's navigation, unless the shell frames the open item alone (frame.tsx). It's left out in place, so the item
  // stays mounted when it comes back.
  const { frame } = useFrame();
  const navigation = frame === 'studio' || frame === 'downloaded';
  const landing = Boolean(itemTypeExtension(proto.contributorKey)?.landing);
  const current = params.artifact
    ? proto.artifacts.find(item => item.studioId === params.artifact)
    : params._splat
      ? findArtifact(proto, params._splat)
      : landing
        ? undefined
        : (proto.artifacts.find(item => item.path === openPath) ?? firstArtifact(proto));
  return (
    <div className='flex min-h-0 flex-1'>
      {navigation && <PrototypeNav proto={proto} current={current} />}
      <Outlet />
    </div>
  );
}
