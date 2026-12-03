// A project's Overview (/visuals/<project>), the page above its Artifacts (nav.tsx): its visuals as cards and nothing
// else, so it presumes no way of working. Built from the platform's collection pieces, as the Visuals index is:
//
// - The header: the project's title and its byline (owner, started), and Export picks in a running studio.
// - The visuals as cards (the platform's ItemGrid of CollectionCards): each with its pick (or newest version) as its cover, what visual type it is and its
//   size, and where it stands. Visuals in a folder are grouped under the folder's name, in the project's order.
import { HugeiconsIcon } from '@hugeicons/react';
import { Download01Icon, Folder01Icon, StarIcon, StarOffIcon, Image02Icon, Link01Icon } from '@hugeicons/core-free-icons';
import { useRouter } from '@tanstack/react-router';
import { artifactLabel, revealInFinder, useManifest, useMe, type Prototype } from '#studio/data';
import { ActionMenu, CollectionCard, ItemGrid } from '#studio/ui';
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  toast,
} from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import {
  Byline,
  Cover,
  data,
  leadOf,
  ownerOf,
  useOrigins,
  useStable,
  versionHref,
  versionName,
  visualName,
} from './shared.tsx';
import type { Visual, VisualProject } from './visuals.ts';
import { canFeature, changeFeatured, isFeatured } from './feature.ts';
import { canExport } from './exporting.ts';
import { ExportDialog, requestExport } from './ExportDialog.tsx';

const HEADING = 'mb-3 text-sm font-semibold text-foreground';

// Where a visual's versions stand, in a few words: "Picked v03 · 8 versions · 2 rejected", or "No pick yet · 3 versions".
const standing = (visual: Visual) => {
  const count = `${visual.versions.length} ${visual.versions.length === 1 ? 'version' : 'versions'}`;
  const rejected = visual.versions.filter(v => v.status === 'rejected').length;
  return [visual.selected ? `Picked ${versionName(visual.selected)}` : 'No pick yet', count, rejected && `${rejected} rejected`]
    .filter(Boolean)
    .join(' · ');
};

export function ProjectOverview({ project, visuals, proto }: { project: VisualProject; visuals: Visual[]; proto: Prototype }) {
  const manifest = useManifest();
  const index = data(manifest)!;
  const origins = useOrigins(manifest, useStable(visuals));
  const typeAndSize = (visual: Visual) => {
    const visualType = index.types.find(f => f.id === visual.type);
    const format = FORMATS[leadOf(visual).format];
    return [visualType?.label, `${format.width}×${format.height}`].filter(Boolean).join(' · ');
  };
  // The visuals by the folder they're in ('' for none), in the project's order, which the build already follows.
  const groups = visuals.reduce<{ folder: string; visuals: Visual[] }[]>((all, visual) => {
    const folder = visual.folder.includes('/') ? visual.folder.slice(0, visual.folder.lastIndexOf('/')) : '';
    const group = all.find(g => g.folder === folder) ?? all[all.push({ folder, visuals: [] }) - 1]!;
    group.visuals.push(visual);
    return all;
  }, []);

  const card = (visual: Visual) => (
    <CollectionCard
      link={{ to: versionHref(visual) }}
      icon={Image02Icon}
      title={visualName(visual)}
      description={typeAndSize(visual)}
      cover={<Cover visual={visual} origin={origins[visual.id]} />}
      meta={standing(visual)}
      menu={<VisualMenu visual={visual} proto={proto} />}
    />
  );
  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <header className='mb-8 flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{project.title}</h1>
            <p className='mt-0.5 flex min-w-0 items-center gap-1.5 text-sm leading-8 text-muted-foreground'>
              <Byline owner={ownerOf(manifest, proto)} created={proto.created} />
            </p>
          </div>
          {canExport() && visuals.some(visual => visual.selected) && (
            // Every visual's pick at each of its formats (ExportDialog.tsx). Visuals with no pick yet are left out.
            <Button variant='outline' size='sm' className='mt-1 shrink-0' onClick={() => requestExport(proto, [project.studioId], 'picks')}>
              <HugeiconsIcon icon={Download01Icon} data-icon='inline-start' />
              Export
            </Button>
          )}
        </header>
        {canExport() && <ExportDialog />}

        {!visuals.length && (
          // A new project: what a visual is, and the step that makes the first one. Visuals are drawn by an agent with real
          // content (the use-visuals skill), so the step is a prompt to hand it.
          <Empty className='border border-dashed'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={Image02Icon} />
              </EmptyMedia>
              <EmptyTitle>No visuals yet</EmptyTitle>
              <EmptyDescription>
                A visual is one image at one format, such as a case study’s card or one of its scenes, made better version
                by version. Add the first with New visual, the + beside Artifacts, or ask your agent for it.
              </EmptyDescription>
            </EmptyHeader>
            <Button
              variant='outline'
              onClick={() =>
                void navigator.clipboard
                  .writeText(
                    `Start the first visual in the Visuals project "${project.title}" (src/visuals/${project.id}/), following the use-visuals skill. Read the project's documents first, if it has any. It should show: `,
                  )
                  .then(() => toast.add({ title: 'Prompt copied' }))
              }
            >
              Copy prompt for the first visual
            </Button>
          </Empty>
        )}

        {groups.map(group => (
          <section key={group.folder} className='mb-10' aria-label={group.folder ? artifactLabel(group.folder) : 'Visuals'}>
            {group.folder && <h2 className={HEADING}>{artifactLabel(group.folder)}</h2>}
            <ItemGrid>
              {group.visuals.map(visual => (
                <li key={visual.id}>{card(visual)}</li>
              ))}
            </ItemGrid>
          </section>
        ))}

      </div>
    </main>
  );
}

// The "…" on a visual's card: reaching it, as the project's menu does (reveal its folder in Finder, export its pick, copy
// a link to it). Renaming, moving and deleting a visual are its folder's, in the
// navigation.
function VisualMenu({ visual, proto }: { visual: Visual; proto: Prototype }) {
  const router = useRouter();
  const local = import.meta.env.DEV;
  const me = useMe();
  const manifest = useManifest();
  const featured = isFeatured(manifest, visual);
  const copy = (text: string, title: string) => void navigator.clipboard.writeText(text).then(() => toast.add({ title }));
  const groups = [
    [
      local && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => revealInFinder(proto, visual.folder) },
      canExport() &&
        visual.selected && { label: 'Export pick', icon: Download01Icon, onSelect: () => requestExport(proto, [visual.id], visualName(visual)) },
      {
        label: 'Copy link',
        icon: Link01Icon,
        onSelect: () => copy(new URL(router.buildLocation({ to: versionHref(visual) as never }).href, location.origin).href, 'Link copied'),
      },
    ],
    // The front page board shows a visual's pick, so only a picked visual can be featured (feature.ts).
    [
      canFeature(me) &&
        (featured || visual.selected) && {
          label: featured ? 'Remove from Featured' : 'Add to Featured',
          icon: featured ? StarOffIcon : StarIcon,
          onSelect: () => void changeFeatured({ op: featured ? 'remove' : 'add' }, visual),
        },
    ],
  ];
  return (
    <ActionMenu
      label={`Actions for ${visualName(visual)}`}
      groups={groups}
      placement='card'
      triggerClassName='bg-background/85 backdrop-blur-[8px]'
    />
  );
}
