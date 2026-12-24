// The layout of a prototype, or of the system content: its navigation (which hides with the rail's toggle,
// or ⌘;) beside the open item. The route (router.tsx) passes in the prototype it loaded.
import { Outlet, useParams, useRouterState } from '@tanstack/react-router';
import { findArtifact, firstArtifact } from '@/platform/app/data/manifest';
import type { Prototype } from '@/platform/app/data/types';
import PrototypeNav from '@/platform/modules/prototypes/viewer/PrototypeNav';
import { itemTypeExtension } from '@/platform/app/extensions';

export default function PrototypeLayout({ proto }: { proto: Prototype }) {
  const params = useParams({ strict: false });
  const openPath = useRouterState({
    select: state => (state.matches.at(-1)?.loaderData as { artifactPath?: string } | undefined)?.artifactPath,
  });
  // The index keeps the currently displayed artifact during an order update.
  // A section with a landing (ModuleApp.itemType) shows it at the item's own address, with nothing in it open yet.
  const landing = Boolean(itemTypeExtension(proto.contributorKey)?.landing);
  // One of its pages (Overview, a module's) isn't one of its files.
  const current = params.page
    ? undefined
    : params.artifact
      ? proto.artifacts.find(item => item.studioId === params.artifact)
      : params._splat
        ? findArtifact(proto, params._splat)
        : landing
          ? undefined
          : (proto.artifacts.find(item => item.path === openPath) ?? firstArtifact(proto));
  return (
    <div className='flex min-h-0 flex-1'>
      <PrototypeNav proto={proto} current={current} />
      <Outlet />
    </div>
  );
}
