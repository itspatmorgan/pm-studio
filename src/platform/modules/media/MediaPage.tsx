// A prototype's Media page (/prototypes/<prototype>/media, under Overview in its navigation): every static file it keeps
// outside Git, to see what takes the room and to manage it. Its artifacts are live, and mostly code; these are the files
// that were cut from them, such as a video's finished cut or a picture saved of a visual, and the ones stored to use in
// them, such as photos and sounds. Only in a running studio, since a published site has nothing to manage.
//
// A row is an artifact or a folder, the largest first, and opens to its files (groups.ts). Each says what uses it (node/where.ts), so
// it's clear what can go. The filters are the kinds of file, and what might need seeing to: nothing uses it, an earlier
// version, changed since, not in the cloud yet. Deleting says what would break first (Remove).
import { useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  Alert02Icon,
  ArrowRight01Icon,
  CloudIcon,
  CloudUploadIcon,
  Delete02Icon,
  Download01Icon,
  File01Icon,
  Folder01Icon,
  Image02Icon,
  LinkSquare02Icon,
  MusicNote01Icon,
  Tick02Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import {
  allPrototypes,
  artifactLabel,
  callModule,
  canChangePrototype,
  revealInFinder,
  useManifest,
  useMe,
  type FileStatus,
  type Prototype,
} from '#studio/data';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { ActionMenu, PageScroll } from '#studio/ui';
import { cn } from '#studio/runtime';
import { groupsOf, inUse, KIND_LABEL, kindOf, nameIn, sizeOf, unused, type Group, type Kind } from './groups.ts';
import type { HostedFile } from './node/files.ts';
import { onMediaChange, useFileStatus } from './status.ts';

const plural = (count: number, one: string) => `${count.toLocaleString()} ${one}${count === 1 ? '' : 's'}`;
const weight = (bytes: number) => {
  const mb = bytes / 1e6;
  return mb < 1
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${mb < 9.95 ? mb.toFixed(1) : Math.round(mb).toLocaleString()} MB`;
};
const ICON: Record<Kind, IconSvgElement> = {
  video: Video01Icon,
  image: Image02Icon,
  sound: MusicNote01Icon,
  other: File01Icon,
};

type Answer = { files: HostedFile[]; keepDays: number };
/** What the prototype keeps, asked again when a file is uploaded or goes. */
function useMedia(proto: Prototype) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [problem, setProblem] = useState<string>();
  const [asked, setAsked] = useState(0);
  useEffect(() => onMediaChange(() => setAsked(n => n + 1)), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `asked` asks again.
  useEffect(() => {
    let live = true;
    callModule<Answer>('media', 'files', { item: proto.studioId }).then(
      now => live && (setAnswer(now), setProblem(undefined)),
      error => live && setProblem((error as Error).message),
    );
    return () => void (live = false);
  }, [proto.studioId, asked]);
  /** Takes deleted files off the page at once, then asks what's left. */
  const without = (gone: readonly HostedFile[]) => {
    const paths = new Set(gone.map(file => file.path));
    setAnswer(now => now && { ...now, files: now.files.filter(file => !paths.has(file.path)) });
    setAsked(n => n + 1);
  };
  return { answer, problem, without };
}

type Mark = 'unused' | 'earlier' | 'changed' | 'pending';
const MARKS: Record<Mark, { label: string; about: string }> = {
  unused: { label: 'Not used', about: 'Nothing in the studio was found using these.' },
  earlier: { label: 'Earlier versions', about: 'Made from versions that newer ones have replaced.' },
  changed: { label: 'Changed since', about: 'What these were made from has changed since they were saved.' },
  pending: { label: 'Not in the cloud', about: 'Only on this computer for now.' },
};
const isMarked = (file: HostedFile, mark: Mark) =>
  mark === 'unused'
    ? unused(file)
    : mark === 'earlier'
      ? Boolean(file.made?.earlier)
      : mark === 'changed'
        ? Boolean(file.made?.changed)
        : !file.stored;

export function MediaPage({ proto }: { proto: Prototype }) {
  const me = useMe();
  const editable = canChangePrototype(proto, me);
  const { answer, problem, without } = useMedia(proto);
  const files = answer?.files;
  const [filter, setFilter] = useState<Kind | Mark | null>(null);
  // One artifact's or folder's, from a link to its saved files.
  const { from } = useRouterState().location.search as { from?: string };
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set(from ? [`made:${from}`] : []));
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<HostedFile[] | null>(null);

  const shown = useMemo(
    () =>
      (files ?? []).filter(
        file => !filter || (filter in MARKS ? isMarked(file, filter as Mark) : kindOf(file.path) === filter),
      ),
    [files, filter],
  );
  const groups = useMemo(() => groupsOf(shown), [shown]);
  const chosen = shown.filter(file => selected.has(file.path));
  // A filter goes when nothing is left under it.
  useEffect(() => {
    if (filter && files?.length && !shown.length) setFilter(null);
  }, [filter, files, shown]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('[role="menu"], [role="dialog"]')) return;
      setSelected(new Set());
    };
    window.addEventListener('keydown', keys, true);
    return () => window.removeEventListener('keydown', keys, true);
  }, []);

  const select = (its: readonly HostedFile[]) => {
    const next = new Set(selected);
    const all = its.every(file => next.has(file.path));
    for (const file of its) all ? next.delete(file.path) : next.add(file.path);
    setSelected(next);
  };
  const toggle = (key: string) => {
    const next = new Set(open);
    if (!next.delete(key)) next.add(key);
    setOpen(next);
  };

  const kinds = (Object.keys(KIND_LABEL) as Kind[]).map(kind => ({
    kind,
    its: (files ?? []).filter(file => kindOf(file.path) === kind),
  }));
  const marks = (Object.keys(MARKS) as Mark[]).map(mark => ({
    mark,
    its: (files ?? []).filter(file => isMarked(file, mark)),
  }));
  const choose = (next: Kind | Mark | null) => (setFilter(next === filter ? null : next), setSelected(new Set()));

  return (
    <PageScroll className='flex flex-col'>
      <div className='mx-auto w-full max-w-5xl grow px-6 pt-12 pb-16'>
        <header className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4'>
          <div className='min-w-0'>
            <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Media</h1>
            <p className='mt-1 text-sm text-muted-foreground'>
              Static files cut from this prototype’s artifacts, or stored to use in them. Kept in the cloud.
            </p>
          </div>
          {!!files?.length && (
            <p className='shrink-0 text-sm whitespace-nowrap text-muted-foreground tabular-nums'>
              <span className='font-medium text-foreground'>{weight(sizeOf(files))}</span> in{' '}
              {plural(files.length, 'file')}
            </p>
          )}
        </header>
        {problem && !files && <p className='text-sm text-muted-foreground'>{problem}</p>}
        {!files && !problem && <Waiting />}
        {files && !files.length && (
          <Empty className='border border-dashed'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={CloudIcon} />
              </EmptyMedia>
              <EmptyTitle>No media yet</EmptyTitle>
              <EmptyDescription>
                Save a picture of a visual, finish a video, or ask your agent to store a file here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {!!files?.length && (
          <>
            <div role='toolbar' aria-label='Filter' className='mb-4 flex flex-wrap items-center gap-1.5'>
              <Chip on={!filter} onClick={() => choose(null)} label='All' />
              {kinds.map(
                ({ kind, its }) =>
                  its.length > 0 && (
                    <Chip
                      key={kind}
                      on={filter === kind}
                      onClick={() => choose(kind)}
                      label={KIND_LABEL[kind]}
                      detail={weight(sizeOf(its))}
                    />
                  ),
              )}
              {marks.some(({ its }) => its.length > 0) && <span aria-hidden className='mx-1.5 h-4 w-px bg-border' />}
              {marks.map(
                ({ mark, its }) =>
                  its.length > 0 && (
                    <Chip
                      key={mark}
                      on={filter === mark}
                      onClick={() => choose(mark)}
                      label={MARKS[mark].label}
                      detail={weight(sizeOf(its))}
                    />
                  ),
              )}
            </div>
            {filter && filter in MARKS && (
              <p className='mb-3 text-xs text-muted-foreground'>
                {MARKS[filter as Mark].about}
                {filter === 'unused' &&
                  ' Check one before you delete it: something outside the studio could still need it.'}
              </p>
            )}
            {(['made', 'stored'] as const).map(section => {
              const its = groups.filter(group => group.section === section);
              if (!its.length) return null;
              return (
                <section key={section} className='mb-8'>
                  <div className={cn(ROW, 'h-8 border-border text-xs text-muted-foreground')}>
                    <h2 className='col-span-3 font-medium text-foreground'>
                      {section === 'made' ? 'Cut from artifacts' : 'Stored to use'}
                    </h2>
                    <span className='hidden md:block'>Used in</span>
                    <span className='text-right tabular-nums'>
                      {weight(its.reduce((sum, group) => sum + group.size, 0))}
                    </span>
                  </div>
                  <ul>
                    {its.map(group => (
                      <GroupRow
                        key={group.key}
                        group={group}
                        proto={proto}
                        open={open.has(group.key)}
                        linked={from !== undefined && group.key === `made:${from}`}
                        onOpen={() => toggle(group.key)}
                        selected={selected}
                        onSelect={select}
                        onRemove={editable ? setRemoving : undefined}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </div>
      {chosen.length > 0 && (
        <div className='pointer-events-none sticky bottom-4 z-10 flex justify-center px-6'>
          <div
            role='toolbar'
            aria-label='Selected files'
            className='pointer-events-auto flex items-center gap-1.5 rounded-xl surface-overlay py-1.5 pr-1.5 pl-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-150 motion-reduce:animate-none'
          >
            <span className='mr-1 text-sm text-foreground tabular-nums'>
              {chosen.length} selected · {weight(sizeOf(chosen))}
            </span>
            <Button variant='ghost' size='sm' onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <span className='mx-1 h-5 w-px bg-border' aria-hidden />
            <Button variant='ghost' size='sm' onClick={() => void download(proto, chosen)}>
              <HugeiconsIcon icon={Download01Icon} data-icon='inline-start' />
              Download
            </Button>
            {editable && (
              <Button variant='ghost' size='sm' onClick={() => setRemoving(chosen)}>
                <HugeiconsIcon icon={Delete02Icon} data-icon='inline-start' />
                Delete
              </Button>
            )}
          </div>
        </div>
      )}
      <Remove
        proto={proto}
        files={removing}
        keepDays={answer?.keepDays ?? 0}
        onClose={() => setRemoving(null)}
        onDone={gone => (setSelected(new Set()), without(gone))}
      />
    </PageScroll>
  );
}

function Waiting() {
  return (
    <div role='status' aria-label='Looking through its files' className='space-y-px'>
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} className='flex h-12 items-center gap-3 border-b border-border/60'>
          <span className='h-8 w-12 rounded bg-muted' />
          <span className='h-3 w-40 rounded bg-muted' />
        </div>
      ))}
    </div>
  );
}

function Chip({ on, label, detail, onClick }: { on: boolean; label: string; detail?: string; onClick(): void }) {
  return (
    <button
      type='button'
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
        on ? 'bg-foreground text-background' : 'text-foreground ring-1 ring-border hover:bg-muted',
      )}
    >
      {label}
      {detail && (
        <span className={cn('font-normal tabular-nums', on ? 'text-background/70' : 'text-muted-foreground')}>
          {detail}
        </span>
      )}
    </button>
  );
}

type RowProps = {
  proto: Prototype;
  selected: ReadonlySet<string>;
  onSelect(files: readonly HostedFile[]): void;
  onRemove?(files: HostedFile[]): void;
};
// Its columns, the same for a group and the files in it, so they line up.
const ROW =
  'group/row grid grid-cols-[1rem_1rem_minmax(0,1fr)_4.5rem_2rem] items-center gap-3 border-b border-border/60 md:grid-cols-[1rem_1rem_minmax(0,1fr)_minmax(0,18rem)_4.5rem_2rem]';

/** `linked` is the row a link asked for, which is brought into view. */
function GroupRow({
  group,
  open,
  linked,
  onOpen,
  ...props
}: RowProps & { group: Group; open: boolean; linked: boolean; onOpen(): void }) {
  const { proto, selected, onSelect, onRemove } = props;
  const { files } = group;
  const navigate = useNavigate();
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (linked) row.current?.scrollIntoView({ block: 'center' });
  }, [linked]);
  const single = files.length === 1;
  const on = files.filter(file => selected.has(file.path)).length;
  const face = files.find(file => file.here && kindOf(file.path) === 'image') ?? files[0]!;
  const source = group.opens && `/prototypes/${proto.studioId}/artifacts/${group.opens}`;
  const about = [
    group.version,
    single ? (files[0]!.made?.name ?? undefined) : plural(files.length, 'file'),
    single && files[0]!.made?.earlier && 'earlier version',
  ].filter(Boolean);
  return (
    <li ref={row}>
      <div className={cn(ROW, 'h-12', (on > 0 || linked) && 'bg-muted/50')}>
        <Check on={on === files.length} some={on > 0} label={`Select ${group.name}`} onClick={() => onSelect(files)} />
        {single ? (
          <span />
        ) : (
          <button
            type='button'
            aria-expanded={open}
            aria-label={`${open ? 'Close' : 'Open'} ${group.name}`}
            onClick={onOpen}
            className='grid size-4 place-items-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
          >
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={14}
              className={cn('transition-transform duration-150 motion-reduce:transition-none', open && 'rotate-90')}
            />
          </button>
        )}
        <div className='flex min-w-0 items-center gap-3'>
          <Thumb proto={proto} file={face} />
          <button
            type='button'
            onClick={() => (single ? void openFile(proto, files[0]!) : onOpen())}
            className='min-w-0 text-left outline-none focus-visible:underline'
          >
            <span className='block truncate text-sm font-medium text-foreground'>{group.name}</span>
            {about.length > 0 && (
              <span className='block truncate text-xs text-muted-foreground'>{about.join(' · ')}</span>
            )}
          </button>
          <Marks files={files} proto={proto} />
        </div>
        <UsedIn files={files} proto={proto} className='hidden md:block' />
        <span className='text-right text-xs text-muted-foreground tabular-nums'>{weight(group.size)}</span>
        <ActionMenu
          label={`Actions for ${group.name}`}
          placement='row'
          groups={[
            [
              { label: 'Download', icon: Download01Icon, onSelect: () => void download(proto, files) },
              Boolean(source) && {
                label: 'Open what it’s from',
                icon: LinkSquare02Icon,
                onSelect: () => void navigate({ to: source as never }),
              },
              {
                label: 'Reveal in Finder',
                icon: Folder01Icon,
                onSelect: () =>
                  void revealInFinder(proto, single ? files[0]!.path : files[0]!.path.replace(/\/[^/]*$/, '')),
              },
            ],
            [onRemove && { label: 'Delete', icon: Delete02Icon, destructive: true, onSelect: () => onRemove(files) }],
          ]}
        />
      </div>
      {open && !single && (
        <ul>
          {files.map(file => (
            <FileRow key={file.path} file={file} group={group} {...props} />
          ))}
        </ul>
      )}
    </li>
  );
}

function FileRow({ file, group, proto, selected, onSelect, onRemove }: RowProps & { file: HostedFile; group: Group }) {
  const on = selected.has(file.path);
  const name = nameIn(group, file);
  // Said on the group's row when they're all of one version.
  const version = !group.version && file.made?.version;
  return (
    <li className={cn(ROW, 'h-10', on && 'bg-muted/50')}>
      <Check on={on} label={`Select ${name}`} onClick={() => onSelect([file])} />
      <span />
      <div className='flex min-w-0 items-center gap-3'>
        <Thumb proto={proto} file={file} small />
        <button
          type='button'
          onClick={() => void openFile(proto, file)}
          className='min-w-0 truncate text-left text-xs text-foreground outline-none hover:underline focus-visible:underline'
        >
          {version && <span className='mr-1.5 text-muted-foreground'>{version}</span>}
          {name}
        </button>
        <Marks files={[file]} proto={proto} />
      </div>
      <UsedIn files={[file]} proto={proto} className='hidden md:block' />
      <span className='text-right text-xs text-muted-foreground tabular-nums'>{weight(file.size)}</span>
      <ActionMenu
        label={`Actions for ${name}`}
        placement='row'
        groups={[
          [
            { label: 'Download', icon: Download01Icon, onSelect: () => void download(proto, [file]) },
            file.here && {
              label: 'Reveal in Finder',
              icon: Folder01Icon,
              onSelect: () => void revealInFinder(proto, file.path),
            },
          ],
          [onRemove && { label: 'Delete', icon: Delete02Icon, destructive: true, onSelect: () => onRemove([file]) }],
        ]}
      />
    </li>
  );
}

const repositoryPath = (proto: Prototype, file: HostedFile) =>
  `src/prototypes/${proto.contributorKey}/${proto.id}/${file.path}`;
// The dev server serves src/ at the studio's base (Vite's root is src/).
const src = (proto: Prototype, file: HostedFile) =>
  `${import.meta.env.BASE_URL}prototypes/${proto.contributorKey}/${proto.id}/${file.path.split('/').map(encodeURIComponent).join('/')}`;

function Thumb({ proto, file, small }: { proto: Prototype; file: HostedFile; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const kind = kindOf(file.path);
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-[4px] bg-muted text-muted-foreground ring-1 ring-foreground/10',
        small ? 'h-6 w-9' : 'h-8 w-12',
      )}
    >
      {kind === 'image' && file.here && !failed ? (
        <img
          src={src(proto, file)}
          alt=''
          loading='lazy'
          decoding='async'
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      ) : kind === 'video' && file.here && !failed ? (
        <video
          src={src(proto, file)}
          preload='metadata'
          muted
          playsInline
          aria-hidden
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      ) : (
        <HugeiconsIcon icon={ICON[kind]} size={small ? 12 : 14} aria-hidden />
      )}
    </span>
  );
}

/** Only what asks for something: being in the cloud, as nearly all of them are, says nothing. */
function Marks({ files, proto }: { files: HostedFile[]; proto: Prototype }) {
  const statuses = useFileStatus(files.filter(file => !file.stored).map(file => repositoryPath(proto, file)));
  const changed = files.filter(file => file.made?.changed).length;
  const waiting = Object.values(statuses).find((status): status is FileStatus => status.tone !== 'done');
  const marks = [
    changed > 0 && { icon: Alert02Icon, label: 'Changed since it was saved. Save it again to bring it up to date.' },
    waiting && { icon: CloudUploadIcon, label: waiting.label },
  ].filter(mark => mark !== false && mark !== undefined);
  return marks.map(({ icon, label }) => (
    <Tooltip key={label}>
      <TooltipTrigger render={<span role='img' aria-label={label} className='shrink-0 text-foreground' />}>
        <HugeiconsIcon icon={icon} size={13} aria-hidden />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  ));
}

type User = { name: string; to?: string };
/** What people call the files that use these: an artifact of this prototype by its name, and one of another's with that prototype's. */
function useUsers(proto: Prototype) {
  const manifest = useManifest();
  return (by: string): User => {
    const [, contributor, id, inside] = /^src\/prototypes\/([^/]+)\/([^/]+)\/(.+)$/.exec(by) ?? [];
    if (!inside) return { name: by.replace(/^src\//, '') };
    if (contributor === proto.contributorKey && id === proto.id) {
      const artifact = proto.artifacts.find(each => each.path === inside);
      return artifact
        ? { name: artifactLabel(inside, proto), to: `/prototypes/${proto.studioId}/artifacts/${artifact.studioId}` }
        : { name: inside };
    }
    const other = allPrototypes(manifest).find(each => each.contributorKey === contributor && each.id === id);
    return {
      name: `${other?.title ?? id} · ${artifactLabel(inside)}`,
      ...(other && { to: `/prototypes/${other.studioId}` }),
    };
  };
}

function UsedIn({ files, proto, className }: { files: HostedFile[]; proto: Prototype; className?: string }) {
  const userOf = useUsers(proto);
  const users = [...new Set(files.flatMap(file => file.uses.filter(use => !use.mentions).map(use => use.by)))].map(
    userOf,
  );
  const mentions = [...new Set(files.flatMap(file => file.uses.filter(use => use.mentions).map(use => use.by)))].map(
    userOf,
  );
  const names = [...new Map(users.map(user => [user.name, user])).values()];
  const [first, ...rest] = names;
  if (!first) {
    const none = files.every(unused);
    return (
      <span className={cn('truncate text-xs text-muted-foreground', className)}>
        {none ? (mentions.length ? `Not used · noted in ${mentions[0]!.name}` : 'Not used') : ''}
      </span>
    );
  }
  return (
    <span className={cn('min-w-0 truncate text-xs text-muted-foreground', className)}>
      {first.to ? (
        <Link to={first.to as never} className='underline-offset-2 hover:text-foreground hover:underline'>
          {first.name}
        </Link>
      ) : (
        first.name
      )}
      {rest.length > 0 && (
        <Tooltip>
          <TooltipTrigger render={<span className='ml-1.5' />}>+{rest.length}</TooltipTrigger>
          <TooltipContent>
            <span className='block max-w-64'>
              {rest
                .slice(0, 12)
                .map(({ name }) => name)
                .join(', ')}
              {rest.length > 12 && `, and ${rest.length - 12} more`}
            </span>
          </TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}

/** Downloads the ones that are only in the cloud first. */
async function here(proto: Prototype, files: readonly HostedFile[]) {
  const away = files.filter(file => !file.here);
  if (!away.length) return;
  const fetching = callModule('media', 'fetch', { item: proto.studioId, files: away.map(file => file.path) });
  void toast
    .promise(fetching, {
      loading: {
        title: `Getting ${plural(away.length, 'file')} from the cloud · ${weight(sizeOf(away))}`,
        type: 'loading',
      },
      success: () => ({ title: `Got ${plural(away.length, 'file')} from the cloud` }),
      error: error => ({ title: (error as Error).message, type: 'error' }),
    })
    .catch(() => {});
  await fetching;
}
async function download(proto: Prototype, files: readonly HostedFile[]) {
  try {
    await here(proto, files);
  } catch {
    return; // It has said why.
  }
  for (const file of files) {
    Object.assign(document.createElement('a'), {
      href: src(proto, file),
      download: file.path.slice(file.path.lastIndexOf('/') + 1),
    }).click();
    // A browser drops downloads that start in the same moment.
    await new Promise(next => setTimeout(next, 200));
  }
}
async function openFile(proto: Prototype, file: HostedFile) {
  // Opened now, while it's still the click that asks, and filled once the file is here.
  const page = window.open(file.here ? src(proto, file) : 'about:blank', '_blank');
  if (file.here) return;
  try {
    await here(proto, [file]);
    if (page) page.location.href = src(proto, file);
  } catch {
    page?.close();
  }
}

/** Asks before anything is deleted, with what would break. */
function Remove({
  proto,
  files,
  keepDays,
  onClose,
  onDone,
}: {
  proto: Prototype;
  files: HostedFile[] | null;
  keepDays: number;
  onClose(): void;
  onDone(gone: HostedFile[]): void;
}) {
  const userOf = useUsers(proto);
  const [busy, setBusy] = useState(false);
  // Kept while the dialog closes.
  const [last, setLast] = useState<HostedFile[]>([]);
  useEffect(() => {
    if (files) setLast(files);
  }, [files]);
  const its = files ?? last;
  const needed = its.filter(inUse);
  const users = [
    ...new Set(needed.flatMap(file => file.uses.filter(use => !use.mentions).map(use => userOf(use.by).name))),
  ];
  const reasons = [
    ...new Set(
      needed.flatMap(file =>
        file.made?.needed ? [`${file.made.from.name}, ${file.made.name.toLowerCase()}: ${file.made.needed}`] : [],
      ),
    ),
  ];
  const onlyHere = its.filter(file => !file.stored);
  const name = its.length === 1 ? its[0]!.path.slice(its[0]!.path.lastIndexOf('/') + 1) : plural(its.length, 'file');
  const remove = async () => {
    setBusy(true);
    try {
      await callModule('media', 'remove', { item: proto.studioId, files: its.map(file => file.path) });
      toast.add({ title: `Deleted ${name} · ${weight(sizeOf(its))}` });
      onDone(its);
      onClose();
    } catch (error) {
      toast.add({ title: (error as Error).message, type: 'error' });
    }
    setBusy(false);
  };
  return (
    <Dialog open={Boolean(files)} onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{needed.length ? `Delete ${name} still in use?` : `Delete ${name}?`}</DialogTitle>
          <DialogDescription>
            {onlyHere.length > 0
              ? `${onlyHere.length === its.length ? (its.length === 1 ? 'It’s' : 'They’re') : `${onlyHere.length} of them ${onlyHere.length === 1 ? 'is' : 'are'}`} only on this computer, so this can’t be undone.`
              : `Your agent can bring ${its.length === 1 ? 'it' : 'them'} back for about ${plural(keepDays, 'day')} after you commit this. Then the stored ${its.length === 1 ? 'copy goes' : 'copies go'}.`}
          </DialogDescription>
        </DialogHeader>
        {needed.length > 0 && (
          <div className='max-h-56 space-y-2 overflow-y-auto rounded-lg bg-muted/60 p-3 text-xs text-foreground'>
            {users.length > 0 && (
              <p>
                {needed.length === its.length ? '' : `${plural(needed.length, 'file')} used. `}These will be missing
                something: {users.slice(0, 8).join(', ')}
                {users.length > 8 && ` and ${users.length - 8} more`}.
              </p>
            )}
            {reasons.slice(0, 6).map(reason => (
              <p key={reason}>{reason}</p>
            ))}
            {reasons.length > 6 && <p>And {reasons.length - 6} more like these.</p>}
          </div>
        )}
        <DialogFooter>
          <Button variant='ghost' onClick={onClose}>
            Cancel
          </Button>
          <Button variant='destructive' disabled={busy} onClick={() => void remove()}>
            {busy ? 'Deleting…' : needed.length ? 'Delete anyway' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** A row's checkbox, drawn as Overview's cards draw theirs. `some` marks part of a group. */
function Check({ on, some, label, onClick }: { on: boolean; some?: boolean; label: string; onClick(): void }) {
  return (
    <button
      type='button'
      role='checkbox'
      aria-checked={on ? true : some ? 'mixed' : false}
      aria-label={label}
      onClick={onClick}
      className={cn(
        'grid size-4 place-items-center rounded-[4px] border outline-none focus-visible:ring-2 focus-visible:ring-ring',
        on || some ? 'border-primary bg-primary text-primary-foreground' : 'border-foreground/25 bg-background',
      )}
    >
      {on ? (
        <HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={2.5} />
      ) : (
        some && <span className='h-0.5 w-2 rounded-full bg-current' />
      )}
    </button>
  );
}
