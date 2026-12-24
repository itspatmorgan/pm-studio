// A prototype's own pages, above its artifacts in its navigation (FileTreePolicy.Above): Overview, every artifact as a
// card (PrototypeOverview.tsx), then the pages modules add (ModuleApp.prototypePages). They're always there and aren't
// content, so they're never renamed, moved or deleted.
import { Link } from '@tanstack/react-router';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { GridViewIcon } from '@hugeicons/core-free-icons';
import { resourceId } from '@/platform/core/resourceIdentity';
import { prototypePagesOf } from '@/platform/app/extensions';
import { navLinkClass, navLinkStyle, type FileTreeContext } from '#studio/ui';

/** Overview's place in a prototype's address, which no module's page may take. */
export const OVERVIEW = 'overview';

export function PrototypePages({ proto, manifest }: FileTreeContext) {
  const row = (page: string, label: string, icon: IconSvgElement) => (
    <Link
      key={page}
      to='/prototypes/$prototype/$page'
      params={{ prototype: resourceId(proto.studioId), page }}
      className={navLinkClass}
      style={navLinkStyle}
    >
      <HugeiconsIcon icon={icon} size={14} className='shrink-0 text-muted-foreground' />
      <span className='min-w-0 flex-1 truncate'>{label}</span>
    </Link>
  );
  return (
    <>
      {row(OVERVIEW, 'Overview', GridViewIcon)}
      {prototypePagesOf(proto, manifest).map(page => row(page.id, page.label, page.icon))}
    </>
  );
}
