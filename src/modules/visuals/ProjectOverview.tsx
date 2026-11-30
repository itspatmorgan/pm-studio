// A project's Overview (/visuals/<project>), the page above its Artifacts (nav.tsx): its visuals as cards and nothing
// else, so it presumes no way of working. Built from the platform's collection pieces, as the Visuals index is:
//
// - The header: the project's title and its byline (owner, started).
// - The visuals as cards (the platform's ItemGrid of CollectionCards): each with its pick (or newest version) as its cover, what kind it is and its
//   size, and where it stands. Visuals in a folder are grouped under the folder's name, in the project's order.
import { Fragment } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Folder01Icon, StarIcon, StarOffIcon, Image02Icon, Link01Icon, MoreHorizontalIcon } from '@hugeicons/core-free-icons';
import { useRouter } from '@tanstack/react-router';
import { artifactLabel, revealInFinder, useManifest, useMe, type Prototype } from '#studio/data';
import { CollectionCard, ItemGrid, menuGroups } from '#studio/ui';
import { cn } from '#studio/runtime';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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
  const kind = (visual: Visual) => {
    const family = index.families.find(f => f.id === visual.family);
    const format = FORMATS[leadOf(visual).format];
    return [family?.label, `${format.width}×${format.height}`].filter(Boolean).join(' · ');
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
      description={kind(visual)}
      cover={<Cover visual={visual} origin={origins[visual.id]} />}
      meta={standing(visual)}
      menu={<VisualMenu visual={visual} proto={proto} />}
    />
  );
  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <header className='mb-8'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{project.title}</h1>
          <p className='mt-0.5 flex min-w-0 items-center gap-1.5 text-sm leading-8 text-muted-foreground'>
            <Byline owner={ownerOf(manifest, proto)} created={proto.created} />
          </p>
        </header>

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

// The "…" on a visual's card: reaching it, as the project's menu does (reveal its folder in Finder, copy a link to its
// current pick). Renaming, moving and deleting a visual are its folder's, in the
// navigation.
function VisualMenu({ visual, proto }: { visual: Visual; proto: Prototype }) {
  const router = useRouter();
  const local = import.meta.env.DEV;
  const me = useMe();
  const manifest = useManifest();
  const featured = isFeatured(manifest, visual);
  const copy = (text: string, title: string) => void navigator.clipboard.writeText(text).then(() => toast.add({ title }));
  const groups = menuGroups([
    [
      local && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => revealInFinder(proto, visual.folder) },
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
  ]);
  return (
    <div className='absolute top-2 right-2'>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${visualName(visual)}`}
          className={cn(
            'inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/card-wrap:opacity-100 group-focus-within/card-wrap:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100',
            'bg-background/85 backdrop-blur-[6px]',
          )}
        >
          <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-auto min-w-44'>
          {groups.map((group, g) => (
            <Fragment key={g}>
              {g > 0 && <DropdownMenuSeparator />}
              {group.map(a => (
                <DropdownMenuItem key={a.label} onClick={() => setTimeout(a.onSelect)}>
                  <HugeiconsIcon icon={a.icon} /> {a.label}
                </DropdownMenuItem>
              ))}
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
