// A project's navigation: Overview, the project's own page (VisualPage.tsx), above its Artifacts, which are the prototype
// file tree with Visuals' policy (ModuleApp.sectionItem). A visual is a folder of versions, shown as one row named by its
// family's word and its folder's name ("Scene · Missed Threats"); its row opens its lead version (the pick, or the newest)
// and stays lit on any of them, while the page's versions panel shows the versions themselves. Everything else is as in
// a prototype: rows are renamed, moved, grouped into folders and dragged into the project's order (meta.json "order"),
// with exports/ kept last.
import { Link } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { GridViewIcon, Image02Icon } from '@hugeicons/core-free-icons';
import type { Artifact, FileNode } from '#studio/data';
import { navLinkClass, navLinkStyle, type FileTreeContext, type FileTreePolicy } from '#studio/ui';
import { data, projectHref, visualName } from './shared.tsx';
import { NewVisualDialog } from './NewVisualDialog.tsx';

const EXPORTS = 'exports';
const VERSION = /^v\d{2,}\.tsx$/;
// The file types a project offers besides visuals: documents (a brief, notes), canvases (a storyboard), and folders to
// group visuals in.
const PROJECT_TYPES = new Set(['document', 'canvas', 'folder']);

const isVisual = (node: FileNode) => Boolean(node.children?.some(c => !c.children && VERSION.test(c.name)));
const visualAt = (node: FileNode, context: FileTreeContext) =>
  isVisual(node)
    ? data(context.manifest)?.visuals.find(v => v.project === context.proto.id && v.folder === node.path)
    : undefined;

// exports/ stays last, after everything you arrange.
const arrange = (nodes: FileNode[]) => [...nodes.filter(n => n.path !== EXPORTS), ...nodes.filter(n => n.path === EXPORTS)];

// A visual's row opens its lead version.
function bundleItem(node: FileNode, items: Map<string, Artifact>, context: FileTreeContext) {
  const visual = visualAt(node, context);
  const lead = visual && (visual.selected ?? visual.versions.at(-1));
  return lead ? items.get(lead.path) : undefined;
}

export const visualPolicy = (base: FileTreePolicy): FileTreePolicy => ({
  ...base,
  Above: ProjectPages,
  fixed: node => node.path === EXPORTS || (base.fixed?.(node) ?? false),
  movable: node => node.path !== EXPORTS && (base.movable?.(node) ?? true),
  arrange,
  bundleItem,
  // A visual's row is marked as an image, not as the view its version is.
  bundleIcon: node => (isVisual(node) ? Image02Icon : undefined),
  // The "+" makes what belongs in a project: a visual first (NewVisualDialog.tsx), then a document, a canvas or a folder.
  // Plain views and diagrams have no place here.
  newOptions: (folder, context) => [
    ...(folder === '' ? [{ target: 'visual', label: 'New visual', icon: Image02Icon }] : []),
    ...base.newOptions(folder, context).filter(option => PROJECT_TYPES.has(option.target)),
  ],
  creationTarget: 'visual',
  CreationDialog: NewVisualDialog,
  // A visual's row says what kind of visual it is, then its name: "Scene · Missed Threats", as its heading does.
  bundleLabel: (node, context) => {
    const visual = visualAt(node, context);
    if (!visual) return undefined;
    const family = data(context.manifest)?.families.find(f => f.id === visual.family);
    return family ? `${family.short} · ${visualName(visual)}` : visualName(visual);
  },
});

// The project's own page, above its Artifacts (FileTreePolicy.Above): Overview, its contact sheet of every visual at its
// pick. It's always there and isn't content, so it's never renamed, moved or deleted; the list below holds what you make.
function ProjectPages(context: FileTreeContext) {
  return (
    <Link
      to={projectHref({ studioId: context.proto.studioId ?? '' }) as never}
      activeOptions={{ exact: true }}
      className={navLinkClass}
      style={navLinkStyle}
    >
      <HugeiconsIcon icon={GridViewIcon} size={14} className='shrink-0 text-muted-foreground' />
      <span className='min-w-0 flex-1 truncate'>Overview</span>
    </Link>
  );
}
