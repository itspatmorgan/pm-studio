// A project's navigation, under the heading Visuals. First All visuals, the project's own page (VisualPage.tsx), then the
// visuals in the project's order, one row each, named by its family's word and its name ("Scene · Missed threats"): a visual is a folder of versions,
// and its row opens its lead version (the selected one, or the newest) and stays lit on any of them, while the page's versions panel shows the versions
// themselves. The project's own files follow, and exports/ last. A visual's folder is declared in meta.json, so it can't
// be renamed or moved from the tree. This is the prototype file tree with Visuals' policy (ModuleApp.sectionItem).
import { Link } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { File01Icon, GridViewIcon, Image02Icon } from '@hugeicons/core-free-icons';
import { artifactLabel, type Artifact, type FileNode } from '#studio/data';
import { navLinkClass, navLinkStyle, type FileTreeContext, type FileTreePolicy } from '#studio/ui';
import { data, projectHref } from './shared.tsx';
import type { Visual } from './visuals.ts';
import { NewVisualDialog } from './NewVisualDialog.tsx';

const EXPORTS = 'exports';

const visualsOf = ({ proto, manifest }: FileTreeContext): Visual[] =>
  data(manifest)?.visuals.filter(v => v.project === proto.id) ?? [];

function arrange(nodes: FileNode[], context: FileTreeContext): FileNode[] {
  const visuals = visualsOf(context);
  const isVisual = (node: FileNode) => visuals.some(p => p.folder === node.path);
  const ordered = visuals.flatMap(p => nodes.filter(n => n.path === p.folder));
  const own = nodes.filter(n => !isVisual(n) && n.path !== EXPORTS);
  return [...ordered, ...own, ...nodes.filter(n => n.path === EXPORTS)];
}

// A visual's row opens its lead version.
function bundleItem(node: FileNode, items: Map<string, Artifact>, context: FileTreeContext) {
  const visual = node.path.includes('/') ? undefined : visualsOf(context).find(p => p.folder === node.path);
  const lead = visual && (visual.selected ?? visual.versions.at(-1));
  return lead ? items.get(lead.path) : undefined;
}

// exports/ and each visual's folder (a top-level folder holding versions) stay where they are.
const standard = (node: FileNode) =>
  node.path === EXPORTS || (!node.path.includes('/') && Boolean(node.children?.some(c => VERSION.test(c.name))));
const VERSION = /^v\d{2,}\.tsx$/;

export const visualPolicy = (base: FileTreePolicy): FileTreePolicy => ({
  ...base,
  // The visuals' order is the project's, not a hand-made one.
  reorder: false,
  Above: ProjectPages,
  pinned: node => node.path === CONTEXT,
  fixed: node => standard(node) || (base.fixed?.(node) ?? false),
  movable: node => !standard(node) && (base.movable?.(node) ?? true),
  arrange,
  bundleItem,
  // A visual's row is marked as an image, not as the view its version is.
  bundleIcon: node => (!node.path.includes('/') && node.children?.some(c => VERSION.test(c.name)) ? Image02Icon : undefined),
  // The "+" makes a visual first (NewVisualDialog.tsx), then what any project folder can hold, such as a brief.
  newOptions: (folder, context) => [
    ...(folder === '' ? [{ target: 'visual', label: 'New visual', icon: Image02Icon }] : []),
    ...base.newOptions(folder, context),
  ],
  creationTarget: 'visual',
  CreationDialog: NewVisualDialog,
  // A visual's row says what kind of visual it is, then its name: "Scene · Missed threats", as its heading and tile do.
  bundleLabel: (node, context) => {
    if (node.path.includes('/')) return undefined;
    const visual = visualsOf(context).find(p => p.folder === node.path);
    if (!visual) return artifactLabel(node.name);
    const family = data(context.manifest)?.families.find(f => f.id === visual.family);
    return family ? `${family.short} · ${visual.name}` : visual.name;
  },
});

// The project's own pages, above its Artifacts (FileTreePolicy.Above): Overview, its contact sheet of every visual at its
// pick, and Context, the one document every visual is made from (CONTEXT, context.md). They're always there and aren't
// contents, so they're never renamed, moved or deleted; the list below holds what you make.
export const CONTEXT = 'context.md';

function ProjectPages(context: FileTreeContext) {
  const project = { studioId: context.proto.studioId ?? '' };
  const doc = context.proto.artifacts.find(a => a.path === CONTEXT && a.studioId);
  return (
    <>
      <Link to={projectHref(project) as never} activeOptions={{ exact: true }} className={navLinkClass} style={navLinkStyle}>
        <HugeiconsIcon icon={GridViewIcon} size={14} className='shrink-0 text-muted-foreground' />
        <span className='min-w-0 flex-1 truncate'>Overview</span>
      </Link>
      {doc && (
        <Link
          to={`/visuals/${project.studioId}/artifacts/${doc.studioId}` as never}
          className={navLinkClass}
          style={navLinkStyle}
        >
          <HugeiconsIcon icon={File01Icon} size={14} className='shrink-0 text-muted-foreground' />
          <span className='min-w-0 flex-1 truncate'>Context</span>
        </Link>
      )}
    </>
  );
}
