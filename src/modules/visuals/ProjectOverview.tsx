// A project's Overview (/visuals/<project>), the page above its Artifacts (nav.tsx). Built from the platform's collection
// pieces, as the Visuals index is, so a visual reads the same here and there:
//
// - The header: the project's title, its line and byline (owner, started), and the cards/list toggle every index shares.
// - Next up, only when something asks for action: a visual whose newest version has a direction (its next version is
//   still to make, with the prompt to copy for it), or one with no pick yet.
// - The visuals as a Collection: each a card with its pick (or newest version) as its cover, what kind it is and its
//   size, and where it stands. Visuals in a folder are grouped under the folder's name, in the project's order.
// - Documents: the project's documents and canvases, when it has any.
import { Fragment } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { CanvasIcon, Copy01Icon, FileEditIcon, Folder01Icon, Image02Icon, Link01Icon, MoreHorizontalIcon, Note01Icon } from '@hugeicons/core-free-icons';
import { useRouter } from '@tanstack/react-router';
import { artifactLabel, artifactLink, openInEditor, revealInFinder, useManifest, type Prototype } from '#studio/data';
import { Collection, CollectionCard, ItemRow, ViewToggle, menuGroups } from '#studio/ui';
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import {
  Byline,
  Cover,
  data,
  leadOf,
  nextName,
  nextPrompt,
  ownerOf,
  useOrigins,
  useStable,
  versionHref,
  versionName,
  visualName,
} from './shared.tsx';
import type { Visual, VisualProject } from './visuals.ts';

const HEADING = 'mb-3 text-sm font-semibold text-foreground';
const COPY = 'inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';

// Where a visual stands, in a few words: "Picked v03 · 8 versions", or "No pick yet".
const standing = (visual: Visual) => {
  const count = `${visual.versions.length} ${visual.versions.length === 1 ? 'version' : 'versions'}`;
  return visual.selected ? `Picked ${versionName(visual.selected)} · ${count}` : `No pick yet · ${count}`;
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
  // What asks for action: a direction waiting on its next version, or a visual with nothing picked.
  const next = visuals.filter(v => v.versions.at(-1)?.direction || !v.selected);
  const documents = proto.artifacts.filter(a => a.fileType === 'document' || a.fileType === 'canvas');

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
  const row = (visual: Visual) => (
    <ItemRow
      key={visual.id}
      link={{ to: versionHref(visual) }}
      icon={Image02Icon}
      title={visualName(visual)}
      meta={standing(visual)}
      menu={<VisualMenu visual={visual} proto={proto} inline />}
    />
  );

  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <header className='mb-8'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{project.title}</h1>
          <div className='mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
            <p className='flex min-w-0 items-center gap-1.5 text-sm leading-8 text-muted-foreground'>
              {project.line && <span className='truncate'>{project.line} ·</span>}
              <Byline owner={ownerOf(manifest, proto)} created={proto.created} />
            </p>
            {visuals.length > 0 && <ViewToggle />}
          </div>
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

        {next.length > 0 && (
          <section className='mb-10' aria-labelledby='visuals-next'>
            <h2 id='visuals-next' className={HEADING}>
              Next up
            </h2>
            <ul className='rounded-xl border border-border p-2'>
              {next.map(visual => {
                const latest = visual.versions.at(-1)!;
                return (
                  <ItemRow
                    key={visual.id}
                    link={{ to: versionHref(visual, latest) }}
                    icon={Image02Icon}
                    title={visualName(visual)}
                    meta={latest.direction ? `${nextName(visual)} from ${versionName(latest)}` : 'No pick yet'}
                    description={latest.direction ?? `Pick one of its ${visual.versions.length} versions, or ask for another.`}
                    menu={
                      latest.direction && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <button
                                type='button'
                                aria-label={`Copy the prompt for ${nextName(visual)}`}
                                className={COPY}
                                onClick={() =>
                                  void navigator.clipboard
                                    .writeText(nextPrompt(project, visual, latest))
                                    .then(() => toast.add({ title: `Prompt for ${nextName(visual)} copied` }))
                                }
                              />
                            }
                          >
                            <HugeiconsIcon icon={Copy01Icon} size={15} />
                          </TooltipTrigger>
                          <TooltipContent>Copy prompt for {nextName(visual)}</TooltipContent>
                        </Tooltip>
                      )
                    }
                  />
                );
              })}
            </ul>
          </section>
        )}

        {groups.map(group => (
          <section key={group.folder} className='mb-10' aria-label={group.folder ? artifactLabel(group.folder) : 'Visuals'}>
            {(group.folder || next.length > 0 || documents.length > 0) && (
              <h2 className={HEADING}>{group.folder ? artifactLabel(group.folder) : 'Visuals'}</h2>
            )}
            <Collection items={group.visuals} keyOf={v => v.id} card={card} row={row} />
          </section>
        ))}

        {documents.length > 0 && (
          <section aria-labelledby='visuals-documents'>
            <h2 id='visuals-documents' className={HEADING}>
              Documents
            </h2>
            <ul className='rounded-xl border border-border p-2'>
              {documents.map(item => (
                <ItemRow
                  key={item.path}
                  link={artifactLink(proto, item)}
                  icon={item.fileType === 'canvas' ? CanvasIcon : Note01Icon}
                  title={artifactLabel(item.path, proto)}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}

// The "…" on a visual's card: reaching it, as the platform's item menu does (open its folder in the editor or Finder, copy
// a link to its current pick or its folder's path). Renaming, moving and deleting a visual are its folder's, in the
// navigation.
function VisualMenu({ visual, proto, inline }: { visual: Visual; proto: Prototype; inline?: boolean }) {
  const router = useRouter();
  const local = import.meta.env.DEV;
  const copy = (text: string, title: string) => void navigator.clipboard.writeText(text).then(() => toast.add({ title }));
  const groups = menuGroups([
    [
      local && { label: 'Open in editor', icon: FileEditIcon, onSelect: () => openInEditor(proto, visual.folder) },
      local && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => revealInFinder(proto, visual.folder) },
      {
        label: 'Copy link',
        icon: Link01Icon,
        onSelect: () => copy(new URL(router.buildLocation({ to: versionHref(visual) as never }).href, location.origin).href, 'Link copied'),
      },
      local && { label: 'Copy path', icon: Copy01Icon, onSelect: () => copy(`src/visuals/${visual.id}`, 'Path copied') },
    ],
  ]);
  return (
    <div className={inline ? undefined : 'absolute top-2 right-2'}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${visualName(visual)}`}
          className={cn(
            'inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/card-wrap:opacity-100 group-focus-within/card-wrap:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100',
            !inline && 'bg-background/85 backdrop-blur-[6px]',
          )}
        >
          <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='min-w-44'>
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
