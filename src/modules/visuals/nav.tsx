// A project's navigation: Overview, the project's own page (VisualPage.tsx), above its Artifacts, which are the prototype
// file tree with Visuals' policy (ModuleApp.itemType.tree). A visual is a folder of versions, shown as one row named by its
// type's word and its folder's name ("Scene · Missed Threats"); its row opens its lead version (the pick, or the newest)
// and stays lit on any of them, while the page's versions panel shows the versions themselves. Everything else is as in
// a prototype: rows are renamed, moved, grouped into folders and dragged into the project's order (meta.json "order"),
// with hosted-media/ kept last (files.last in module.ts).
import { Link, useRouterState } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { CloudIcon, GridViewIcon, Image02Icon } from '@hugeicons/core-free-icons';
import { canSave } from './exporting.ts';
import { exportsLink } from './SavedExports.tsx';
import type { Artifact, FileNode } from '#studio/data';
import { navLinkClass, navLinkStyle, type FileTreeContext, type FileTreePolicy } from '#studio/ui';
import { data, projectHref, visualName } from './shared.tsx';
import { NewVisualDialog } from './NewVisualDialog.tsx';

const VERSION = /^v\d{2,}\.tsx$/;

const isVisual = (node: FileNode) => Boolean(node.children?.some(c => !c.children && VERSION.test(c.name)));
const visualAt = (node: FileNode, context: FileTreeContext) =>
  isVisual(node)
    ? data(context.manifest)?.visuals.find(v => v.project === context.proto.id && v.folder === node.path)
    : undefined;

// A visual's row opens its lead version.
function bundleItem(node: FileNode, items: Map<string, Artifact>, context: FileTreeContext) {
  const visual = visualAt(node, context);
  const lead = visual && (visual.selected ?? visual.versions.at(-1));
  return lead ? items.get(lead.path) : undefined;
}

export const visualPolicy = (base: FileTreePolicy): FileTreePolicy => ({
  ...base,
  Above: ProjectPages,
  bundleItem,
  // The "+" makes a visual first (NewVisualDialog.tsx), then what the project's type offers (module.ts files.offer).
  newOptions: (folder, context) => [
    ...(folder === '' ? [{ target: 'visual', label: 'New visual', icon: Image02Icon }] : []),
    ...base.newOptions(folder, context),
  ],
  creationTarget: 'visual',
  CreationDialog: NewVisualDialog,
  // A visual's row is marked as an image, not as the view its version is, and says what visual type it is, then its
  // name: "Scene · Missed Threats", as its heading does.
  bundleRow: (node, context) => {
    const visual = visualAt(node, context);
    if (!visual) return isVisual(node) ? { icon: Image02Icon } : undefined;
    const visualType = data(context.manifest)?.types.find(f => f.id === visual.type);
    return { icon: Image02Icon, label: visualType ? `${visualType.short} · ${visualName(visual)}` : visualName(visual) };
  },
});

// The project's own pages, above its Artifacts (FileTreePolicy.Above): Overview, its contact sheet of every visual at its
// pick, and, in a running studio, Exports, the files saved to the project (SavedExports.tsx), with how many there are.
// They're always there and aren't content, so they're never renamed, moved or deleted; the list below holds what you make.
function ProjectPages(context: FileTreeContext) {
  const { show } = useRouterState().location.search as { show?: unknown };
  const project = data(context.manifest)?.projects.find(p => p.id === context.proto.id);
  const studioId = context.proto.studioId ?? '';
  const exports = import.meta.env.DEV && project && (project.saved.length > 0 || canSave());
  return (
    <>
      <Link
        to={projectHref({ studioId }) as never}
        activeOptions={{ exact: true }}
        // Exports shares the project's address, so Overview steps back while it's open.
        activeProps={show === 'exports' ? ({ 'data-status': 'inactive' } as never) : undefined}
        className={navLinkClass}
        style={navLinkStyle}
      >
        <HugeiconsIcon icon={GridViewIcon} size={14} className='shrink-0 text-muted-foreground' />
        <span className='min-w-0 flex-1 truncate'>Overview</span>
      </Link>
      {exports && (
        <Link {...(exportsLink({ studioId }) as unknown as { to: never })} activeOptions={{ exact: true, includeSearch: true }} className={navLinkClass} style={navLinkStyle}>
          <HugeiconsIcon icon={CloudIcon} size={14} className='shrink-0 text-muted-foreground' />
          <span className='min-w-0 flex-1 truncate'>Exports</span>
          {project.saved.length > 0 && <span className='text-xs tabular-nums text-muted-foreground'>{project.saved.length}</span>}
        </Link>
      )}
    </>
  );
}
