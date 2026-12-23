// A project's Overview (/visuals/<project>), the page above its Artifacts (nav.tsx): its visuals as cards and nothing
// else, so it presumes no way of working. Built from the platform's collection pieces, as the Visuals index is:
//
// - The header: the project's title and its byline (owner, started).
// - The visuals as cards (the platform's ItemGrid of CollectionCards): each with its pick (or newest version) as its cover, what visual type it is and its
//   size, where it stands, and whether that version is saved to the cloud. Visuals in a folder are grouped under the
//   folder's name, in the project's order.
// - In a running studio, each card can be selected (its checkbox, ⌘- or shift-click; ⌘A all, Esc none), and a bar
//   exports the selection: Download, or Save to cloud (exporting.ts), each at the version its card shows.
import { useEffect, useState, type MouseEvent } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  CloudIcon,
  CloudUploadIcon,
  Download01Icon,
  Folder01Icon,
  StarIcon,
  StarOffIcon,
  Image02Icon,
  Link01Icon,
  Tick02Icon,
  Rocket01Icon,
} from '@hugeicons/core-free-icons';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { artifactLabel, canChangePrototype, revealInFinder, useManifest, useMe, type Prototype } from '#studio/data';
import { cn } from '#studio/runtime';
import { ActionMenu, CollectionCard, ItemGrid } from '#studio/ui';
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  toast,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import {
  Byline,
  Cover,
  data,
  leadOf,
  putToUsePrompt,
  ownerOf,
  useOrigins,
  useStable,
  versionHref,
  versionName,
  visualName,
} from './shared.tsx';
import type { Visual, VisualProject } from './visuals.ts';
import { canFeature, changeFeatured, isFeatured } from './feature.ts';
import { canExport, canSave } from './exporting.ts';
import { ExportDialog, requestExport } from './ExportDialog.tsx';
import { exportsLink } from './SavedExports.tsx';

const HEADING = 'mb-3 text-sm font-semibold text-foreground';

// Which version a card shows, whether it's the one in use, and how many there are: "Picked v03, live · 8 versions",
// "Picked v04 · v03 live · 8 versions" while a new pick waits to be put to use, or "No pick yet · 3 versions". The rest
// of the review (what's rejected, what's in the running) is the visual's own page's to show.
const standing = (visual: Visual) => {
  const count = `${visual.versions.length} ${visual.versions.length === 1 ? 'version' : 'versions'}`;
  const { selected, live } = visual;
  const pick = !selected ? 'No pick yet' : live?.studioId === selected.studioId ? `Picked ${versionName(selected)}, live` : `Picked ${versionName(selected)}`;
  return [pick, live && live.studioId !== selected?.studioId && `${versionName(live)} live`, count].filter(Boolean).join(' · ');
};

// Whether the version a card shows is saved to the cloud: a quiet cloud, named on hover, at the line's end. Words only
// when it asks for something: once its version has changed since it was saved.
function SavedMark({ project, visual }: { project: VisualProject; visual: Visual }) {
  const lead = leadOf(visual);
  const saved = project.saved.filter(entry => entry.version === lead.studioId);
  if (!saved.length) return null;
  const changed = saved.some(entry => entry.changed);
  const label = changed
    ? `${versionName(lead)} changed since it was saved to the cloud`
    : `${versionName(lead)} saved to the cloud`;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            role='img'
            aria-label={label}
            className={cn('ml-auto inline-flex shrink-0 items-center gap-1', changed && 'text-foreground')}
          />
        }
      >
        <HugeiconsIcon icon={changed ? Alert02Icon : CloudIcon} size={12} aria-hidden />
        {changed && 'Changed since saved'}
      </TooltipTrigger>
      <TooltipContent side='top'>{label}</TooltipContent>
    </Tooltip>
  );
}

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

  // The selection, in a running studio: visuals by ID, and the last one clicked, where a shift-click's range starts.
  const me = useMe();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [anchor, setAnchor] = useState<string | null>(null);
  const selecting = canExport();
  const toggle = (visual: Visual, range: boolean) => {
    const next = new Set(selected);
    if (range && anchor) {
      const [from, to] = [visuals.findIndex(v => v.id === anchor), visuals.findIndex(v => v.id === visual.id)].sort((a, b) => a - b);
      for (const v of visuals.slice(from, to + 1)) next.add(v.id);
    } else if (next.has(visual.id)) next.delete(visual.id);
    else next.add(visual.id);
    setSelected(next);
    setAnchor(visual.id);
  };
  useEffect(() => {
    if (!selecting) return;
    // Heard before anything else (capture), so an Escape that closes an open menu or dialog leaves the selection alone.
    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [contenteditable="true"]')) return;
      if (document.querySelector('[role="menu"], [role="dialog"]')) return;
      if (event.key === 'a' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSelected(new Set(visuals.map(v => v.id)));
      } else if (event.key === 'Escape') setSelected(new Set());
    };
    window.addEventListener('keydown', keys, true);
    return () => window.removeEventListener('keydown', keys, true);
  }, [selecting, visuals]);
  const chosen = visuals.filter(v => selected.has(v.id));
  const editable = canChangePrototype(proto, me);
  const label = chosen.length === 1 ? visualName(chosen[0]!) : `${chosen.length} visuals`;
  const viewExports = () => void navigate(exportsLink(project) as never);
  const exportChosen = (destination: 'download' | 'save') =>
    requestExport({ destination, project, versions: chosen.map(v => leadOf(v).studioId), label, onView: viewExports });

  const card = (visual: Visual) => {
    const on = selected.has(visual.id);
    // ⌘- or shift-clicking a card selects it instead of opening it.
    const select = (event: MouseEvent) => {
      if (!selecting || !(event.metaKey || event.ctrlKey || event.shiftKey)) return;
      event.preventDefault();
      toggle(visual, event.shiftKey);
    };
    return (
      <div onClickCapture={select} className={cn('group/select relative h-full rounded-xl', on && 'ring-2 ring-primary ring-offset-2 ring-offset-background')}>
        <CollectionCard
          link={{ to: versionHref(visual) }}
          icon={Image02Icon}
          title={visualName(visual)}
          description={typeAndSize(visual)}
          cover={<Cover visual={visual} origin={origins[visual.id]} />}
          meta={
            <span className='flex min-w-0 flex-1 items-center gap-x-1.5'>
              <span className='truncate'>{standing(visual)}</span>
              <SavedMark project={project} visual={visual} />
            </span>
          }
          menu={<VisualMenu visual={visual} proto={proto} project={project} />}
        />
        {selecting && (
          <button
            type='button'
            role='checkbox'
            aria-checked={on}
            aria-label={`Select ${visualName(visual)}`}
            onClick={event => toggle(visual, event.shiftKey)}
            className={cn(
              'absolute top-2 left-2 grid size-5 place-items-center rounded-md border bg-background/85 backdrop-blur-[8px] transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-ring',
              on ? 'border-primary bg-primary text-primary-foreground' : 'border-foreground/25',
              !on && !selected.size && 'opacity-0 group-hover/select:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
            )}
          >
            {on && <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.5} />}
          </button>
        )}
      </div>
    );
  };
  return (
    // A column, so the page's content fills the height and the selection bar (sticky at the bottom) rests at the foot of
    // the window even when there's little above it.
    <main className='flex min-w-0 flex-1 flex-col overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl grow px-6 pt-12 pb-16'>
        <header className='mb-8 flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{project.title}</h1>
            <p className='mt-0.5 flex min-w-0 items-center gap-1.5 text-sm leading-8 text-muted-foreground'>
              <Byline owner={ownerOf(manifest, proto)} created={proto.created} />
            </p>
          </div>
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
                A visual is one image or film at one format, such as a case study’s card or one of its scenes, made better version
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
          <section key={group.folder} className='mb-10' aria-label={group.folder ? group.folder.split('/').map(f => artifactLabel(f)).join(', ') : 'Visuals'}>
            {group.folder && (
              // A folder in a folder names its parents first, quietly, so "Explored" reads as About's.
              <h2 className={HEADING}>
                {group.folder
                  .split('/')
                  .slice(0, -1)
                  .map((parent, i) => (
                    <span key={i} className='font-normal text-muted-foreground'>
                      {artifactLabel(parent)} /{' '}
                    </span>
                  ))}
                {artifactLabel(group.folder.split('/').at(-1)!)}
              </h2>
            )}
            <ItemGrid>
              {group.visuals.map(visual => (
                <li key={visual.id}>{card(visual)}</li>
              ))}
            </ItemGrid>
          </section>
        ))}
      </div>
      {selecting && chosen.length > 0 && (
        // What's selected, and what to do with it: where the files go is the action, and the Export dialog it opens lists
        // the files and what they're drawn at. Centered under the cards.
        <div className='pointer-events-none sticky bottom-4 z-10 flex justify-center px-6'>
          <div
            role='toolbar'
            aria-label='Selected visuals'
            className='pointer-events-auto flex items-center gap-1.5 rounded-xl surface-overlay py-1.5 pr-1.5 pl-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-150 motion-reduce:animate-none'
          >
            <span className='mr-1 text-sm text-foreground'>{chosen.length} selected</span>
            <Button variant='ghost' size='sm' onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <span className='mx-1 h-5 w-px bg-border' aria-hidden />
            <Button variant='outline' size='sm' onClick={() => exportChosen('download')}>
              <HugeiconsIcon icon={Download01Icon} data-icon='inline-start' />
              Download
            </Button>
            {canSave() && editable && (
              <Button size='sm' onClick={() => exportChosen('save')}>
                <HugeiconsIcon icon={CloudUploadIcon} data-icon='inline-start' />
                Save to cloud
              </Button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

// The "…" on a visual's card: reaching it, as the project's menu does (reveal its folder in Finder, download it or save it
// to the project at the version its card shows, copy a link to it). Renaming, moving and deleting a visual are its
// folder's, in the navigation.
function VisualMenu({ visual, proto, project }: { visual: Visual; proto: Prototype; project: VisualProject }) {
  const router = useRouter();
  const navigate = useNavigate();
  const lead = leadOf(visual);
  const label = `${visualName(visual)} ${versionName(lead)}`;
  const local = import.meta.env.DEV;
  const me = useMe();
  const manifest = useManifest();
  const featured = isFeatured(manifest, visual);
  const copy = (text: string, title: string) => void navigator.clipboard.writeText(text).then(() => toast.add({ title }));
  // Exporting first, in two plain verbs: the card shows which version they export, and the Export dialog each opens what
  // it's drawn at.
  const exportLead = (destination: 'download' | 'save') =>
    requestExport({ destination, project, versions: [lead.studioId], label, onView: () => void navigate(exportsLink(project) as never) });
  const groups = [
    [
      canExport() && { label: 'Download', icon: Download01Icon, onSelect: () => exportLead('download') },
      canSave() && canChangePrototype(proto, me) && { label: 'Save to cloud', icon: CloudUploadIcon, onSelect: () => exportLead('save') },
      // Its saved files, on the Exports page's table, narrowed to this visual.
      import.meta.env.DEV &&
        project.saved.some(entry => entry.visual === visual.id) && {
          label: 'Show saved files',
          icon: CloudIcon,
          onSelect: () => void navigate(exportsLink(project, visual) as never),
        },
    ],
    [
      local && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => revealInFinder(proto, visual.folder) },
      {
        label: 'Copy link',
        icon: Link01Icon,
        onSelect: () => copy(new URL(router.buildLocation({ to: versionHref(visual) as never }).href, location.origin).href, 'Link copied'),
      },
    ],
    // A pick that isn't in use yet: the job that puts it there, for your agent (putToUsePrompt, as on the visual's page).
    [
      local &&
        canChangePrototype(proto, me) &&
        visual.selected &&
        visual.live?.studioId !== visual.selected.studioId && {
          label: `Put ${versionName(visual.selected)} to use`,
          icon: Rocket01Icon,
          onSelect: () =>
            copy(
              putToUsePrompt(project, visual, visual.selected!, data(manifest)?.types.find(t => t.id === visual.type)),
              `Prompt copied. Your agent puts ${versionName(visual.selected!)} to use.`,
            ),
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
      triggerClassName='border border-foreground/25 bg-background/85 backdrop-blur-[8px]'
    />
  );
}
