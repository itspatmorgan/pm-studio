// A prototype's Media page (/prototypes/<prototype>/media, under Overview in its navigation): the static files it keeps
// outside Git, to see what takes the room and to manage it. Its artifacts are live, and mostly code, so they aren't here.
// Only in a running studio, since a published site has nothing to manage.
//
// It's one table. A row is a thing a person would name, and opens to its files when it's kept as several (items.ts). The
// tabs are the two kinds of thing: captures, saved from the prototype's artifacts, and assets, stored to use in them. The
// columns say what each is and sort it, and the filters are over the same columns, with one more for what needs seeing to.
// The view is in the address, so going to where something is used and back keeps it. Deleting says what would break first.
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  CloudIcon,
  Delete02Icon,
  Download01Icon,
  File01Icon,
  Folder01Icon,
  Image02Icon,
  LinkSquare02Icon,
  MusicNote01Icon,
  Search01Icon,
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
  type Prototype,
} from '#studio/data';
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHead,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#studio/components';
import { ActionMenu, PageScroll, SelectionBar } from '#studio/ui';
import { cn } from '#studio/runtime';
import {
  FACETS,
  found,
  itemsOf,
  largestFirst,
  nameIn,
  sizeOf,
  sorted,
  STATUS,
  TYPE_LABEL,
  typeOf,
  usesOf,
  valuesOf,
  type Column,
  type Facet,
  type Filters,
  type Item,
  type Status,
  type Type,
} from './items.ts';
import type { HostedFile } from './node/files.ts';
import { onMediaChange } from './status.ts';

const plural = (count: number, one: string) => `${count.toLocaleString()} ${one}${count === 1 ? '' : 's'}`;
const weight = (bytes: number) => {
  const mb = bytes / 1e6;
  return mb < 1
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${mb < 9.95 ? mb.toFixed(1) : Math.round(mb).toLocaleString()} MB`;
};
const ICON: Record<Type, IconSvgElement> = {
  video: Video01Icon,
  image: Image02Icon,
  audio: MusicNote01Icon,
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

const VIEWS = {
  all: { label: 'All', about: 'Every static file this prototype keeps in the cloud.' },
  capture: { label: 'Captures', about: 'Videos and pictures saved from this prototype’s artifacts.' },
  asset: { label: 'Assets', about: 'Photos, sounds and other files stored to use in this prototype.' },
} as const;
type View = keyof typeof VIEWS;

const FACET: Record<Facet, { label: string; name(value: string): string }> = {
  type: { label: 'Type', name: value => TYPE_LABEL[value as Type] },
  folder: { label: 'Folder', name: value => value || 'No folder' },
  usage: { label: 'Usage', name: value => (value === 'used' ? 'Used' : 'Not used') },
  status: { label: 'Status', name: value => STATUS[value as Status].label },
};

/** What the address says of the view. `from` is one artifact's captures, by its path in the prototype. */
type Search = Partial<Record<Facet, string[]>> & {
  view?: View;
  sort?: Column;
  order?: 'up' | 'down';
  from?: string;
  q?: string;
};

// Rows drawn at a time, with more as the end comes near, so hundreds of pictures don't load at once.
const PAGE = 80;

export function MediaPage({ proto }: { proto: Prototype }) {
  const editable = canChangePrototype(proto, useMe());
  const { answer, problem, without } = useMedia(proto);
  const navigate = useNavigate();
  const search = useRouterState().location.search as Search;
  const { from } = search;
  const view = search.view && search.view in VIEWS ? search.view : 'all';
  const column = search.sort ?? 'size';
  const descending = search.order ? search.order === 'down' : largestFirst(column);
  const go = (change: Search) =>
    void navigate({
      to: '.',
      search: Object.fromEntries(
        Object.entries({ ...search, ...change }).filter(([, value]) => value?.length),
      ) as never,
      replace: true,
    });
  // Typed here, and put in the address behind it.
  const [words, setWords] = useState(search.q ?? '');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<HostedFile[] | null>(null);
  const [room, setRoom] = useState(PAGE);

  const items = useMemo(() => itemsOf(answer?.files ?? []), [answer]);
  const inView = items.filter(item => (view === 'all' || item.kind === view) && (!from || item.from?.path === from));
  const filters: Filters = Object.fromEntries(FACETS.flatMap(facet => (search[facet] ? [[facet, search[facet]]] : [])));
  const shown = sorted(found(inView, filters, words), column, descending);
  const narrowed = Boolean(words.trim() || from || Object.keys(filters).length);
  const chosen = shown.flatMap(item => item.files).filter(file => selected.has(file.path));

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('[role="menu"], [role="dialog"]')) return;
      setSelected(new Set());
    };
    window.addEventListener('keydown', keys, true);
    return () => window.removeEventListener('keydown', keys, true);
  }, []);

  /** Selects these, or clears them when they all are. */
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
  const clear = () => {
    setWords('');
    go({ q: undefined, from: undefined, type: undefined, folder: undefined, usage: undefined, status: undefined });
  };
  const everything = shown.flatMap(item => item.files);
  const head = (id: Column, label: string, className?: string) => (
    <TableSortHead
      align={id === 'size' ? 'right' : 'left'}
      sorted={column === id ? (descending ? 'descending' : 'ascending') : undefined}
      onSort={() => {
        const down = column === id ? !descending : largestFirst(id);
        go({ sort: id, order: down ? 'down' : 'up' });
      }}
      className={className}
    >
      {label}
    </TableSortHead>
  );

  return (
    // A column, so the selection bar rests at the foot of the window even when there's little above it.
    <PageScroll className='flex flex-col'>
      <div className='mx-auto w-full max-w-5xl grow px-6 pt-12 pb-16'>
        <header className='mb-4'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Media</h1>
          <div className='mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
            <p className='min-w-0 text-sm leading-8 text-muted-foreground'>{VIEWS[view].about}</p>
            {items.length > 0 && (
              <SearchBox
                value={words}
                onChange={next => {
                  setWords(next);
                  go({ q: next || undefined });
                }}
              />
            )}
          </div>
        </header>
        {problem && !answer && <p className='text-sm text-muted-foreground'>{problem}</p>}
        {!answer && !problem && <Waiting />}
        {answer && !items.length && (
          <Nothing title='No media yet'>
            Save a picture of a visual, finish a video, or ask your agent to store a file here.
          </Nothing>
        )}
        {items.length > 0 && (
          <>
            <div className='mb-2 flex flex-wrap items-center gap-2'>
              <Tabs
                value={view}
                onValueChange={next => {
                  go({ view: next === 'all' ? undefined : (next as View), folder: undefined });
                  setSelected(new Set());
                }}
              >
                <TabsList>
                  {(Object.keys(VIEWS) as View[]).map(id => (
                    <TabsTrigger key={id} value={id}>
                      {VIEWS[id].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              {FACETS.map(facet => (
                <FacetMenu
                  key={facet}
                  facet={facet}
                  items={inView}
                  chosen={filters[facet] ?? []}
                  onChoose={values => go({ [facet]: values })}
                />
              ))}
              {from && (
                <Button variant='outline' onClick={() => go({ from: undefined })} aria-label='Show everything'>
                  From
                  <Badge variant='secondary'>{artifactLabel(from, proto)}</Badge>
                  <HugeiconsIcon icon={Cancel01Icon} data-icon='inline-end' />
                </Button>
              )}
              {narrowed && (
                <Button variant='ghost' onClick={clear}>
                  Clear
                </Button>
              )}
              <p className='ml-auto text-sm whitespace-nowrap text-muted-foreground tabular-nums' role='status'>
                {narrowed
                  ? `${shown.length.toLocaleString()} of ${plural(inView.length, 'item')}`
                  : plural(shown.length, 'item')}{' '}
                · {weight(sizeOf(everything))}
              </p>
            </div>
            {search.usage?.join() === 'unused' && (
              <p className='text-sm leading-8 text-muted-foreground'>
                Nothing in this studio uses these. Something outside it, such as your website, still could.
              </p>
            )}
            {shown.length ? (
              <Table stickyHeader className='table-fixed'>
                <TableHeader>
                  <TableRow className='hover:bg-transparent'>
                    <TableHead className='w-8'>
                      <Checkbox
                        aria-label='Select all'
                        checked={chosen.length === everything.length}
                        indeterminate={chosen.length > 0 && chosen.length < everything.length}
                        onCheckedChange={() =>
                          setSelected(new Set(chosen.length ? [] : everything.map(file => file.path)))
                        }
                      />
                    </TableHead>
                    {head('name', 'Name')}
                    {head('type', 'Type', 'hidden w-20 md:table-cell')}
                    {head('folder', 'Folder', 'hidden w-44 lg:table-cell')}
                    {head('usage', 'Used in', 'hidden w-44 md:table-cell')}
                    {head('size', 'Size', 'w-20')}
                    <TableHead className='w-11'>
                      <span className='sr-only'>Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.slice(0, room).map(item => (
                    <ItemRows
                      key={item.key}
                      item={item}
                      proto={proto}
                      open={open.has(item.key)}
                      onOpen={() => toggle(item.key)}
                      selected={selected}
                      onSelect={select}
                      onRemove={editable ? setRemoving : undefined}
                    />
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Nothing title='No matches'>Try a different search, or clear the filters.</Nothing>
            )}
            {shown.length > room && <More onNear={() => setRoom(room + PAGE)} />}
          </>
        )}
      </div>
      {chosen.length > 0 && (
        <SelectionBar
          label='Selected files'
          onClear={() => setSelected(new Set())}
          actions={
            <>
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
            </>
          }
        >
          {chosen.length.toLocaleString()} selected
          <span className='max-sm:hidden'> · {weight(sizeOf(chosen))}</span>
        </SelectionBar>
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

/** As Prototypes and Systems have it. */
function SearchBox({ value, onChange }: { value: string; onChange(next: string): void }) {
  return (
    <form role='search' onSubmit={event => event.preventDefault()} className='w-56 shrink-0 max-sm:w-full'>
      <InputGroup>
        <InputGroupAddon>
          <HugeiconsIcon icon={Search01Icon} />
        </InputGroupAddon>
        <InputGroupInput
          inputMode='search'
          aria-label='Search media'
          placeholder='Search'
          value={value}
          onChange={event => onChange(event.target.value)}
        />
        {value && (
          <InputGroupAddon align='inline-end'>
            <InputGroupButton size='icon-xs' aria-label='Clear search' onClick={() => onChange('')}>
              <HugeiconsIcon icon={Cancel01Icon} />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </form>
  );
}

function Waiting() {
  return (
    <div role='status' aria-label='Looking through its files' className='space-y-3 pt-4'>
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} className='flex items-center gap-3'>
          <Skeleton className='h-7 w-11' />
          <Skeleton className='h-4 w-40' />
        </div>
      ))}
    </div>
  );
}

function Nothing({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Empty className='border border-dashed py-16'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <HugeiconsIcon icon={CloudIcon} />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{children}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** The end of the rows drawn so far. */
function More({ onNear }: { onNear(): void }) {
  const end = useRef<HTMLDivElement>(null);
  const near = useRef(onNear);
  near.current = onNear;
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => entry!.isIntersecting && near.current(), {
      rootMargin: '600px',
    });
    seen.observe(end.current!);
    return () => seen.disconnect();
  });
  return <div ref={end} className='h-px' />;
}

/** One filter: its values here with how many items have each. It goes when it has nothing to choose between. */
function FacetMenu({
  facet,
  items,
  chosen,
  onChoose,
}: {
  facet: Facet;
  items: readonly Item[];
  chosen: readonly string[];
  onChoose(values: string[]): void;
}) {
  const { label, name } = FACET[facet];
  const counts = new Map<string, number>();
  for (const value of items.flatMap(item => valuesOf(item, facet))) counts.set(value, (counts.get(value) ?? 0) + 1);
  // Not every item has a status, so one is enough to tell them apart.
  if (!chosen.length && counts.size < (facet === 'status' ? 1 : 2)) return null;
  const values = [...counts].sort(([a], [b]) => name(a).localeCompare(name(b)));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='outline' />}>
        {label}
        {chosen.length > 0 && (
          <Badge variant='secondary'>{chosen.length === 1 ? name(chosen[0]!) : chosen.length}</Badge>
        )}
        <HugeiconsIcon icon={ArrowDown01Icon} data-icon='inline-end' className='text-muted-foreground' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-auto min-w-44'>
        {values.map(([value, count]) => (
          <DropdownMenuCheckboxItem
            key={value}
            closeOnClick={false}
            checked={chosen.includes(value)}
            onCheckedChange={on => onChoose(on ? [...chosen, value] : chosen.filter(each => each !== value))}
          >
            <span className='mr-6'>{name(value)}</span>
            <span className='ml-auto text-xs text-muted-foreground tabular-nums'>{count}</span>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type RowProps = {
  proto: Prototype;
  selected: ReadonlySet<string>;
  onSelect(files: readonly HostedFile[]): void;
  onRemove?(files: HostedFile[]): void;
};

/** An item's row, and its files' under it while it's open. */
function ItemRows({ item, open, onOpen, ...props }: RowProps & { item: Item; open: boolean; onOpen(): void }) {
  const { proto, selected, onSelect, onRemove } = props;
  const { files } = item;
  const navigate = useNavigate();
  const single = files.length === 1;
  const on = files.filter(file => selected.has(file.path)).length;
  const face =
    files.find(file => file.here && typeOf(file.path) === 'image') ?? files.find(file => file.here) ?? files[0]!;
  const artifact = item.from?.opens && `/prototypes/${proto.studioId}/artifacts/${item.from.opens}`;
  return (
    <>
      <Row
        label={item.name}
        files={files}
        on={on}
        onSelect={() => onSelect(files)}
        proto={proto}
        type={TYPE_LABEL[item.type]}
        folder={item.folder}
        actions={[
          [
            { label: 'Download', icon: Download01Icon, onSelect: () => void download(proto, files) },
            Boolean(artifact) && {
              label: 'Open artifact',
              icon: LinkSquare02Icon,
              onSelect: () => void navigate({ to: artifact as never }),
            },
            face.here && {
              label: 'Reveal in Finder',
              icon: Folder01Icon,
              onSelect: () => void revealInFinder(proto, face.path),
            },
          ],
          [onRemove && { label: 'Delete', icon: Delete02Icon, destructive: true, onSelect: () => onRemove(files) }],
        ]}
      >
        <Thumb proto={proto} file={face} />
        <NameButton
          onClick={() => (single ? void openFile(proto, files[0]!) : onOpen())}
          open={single ? undefined : open}
        >
          {item.name}
        </NameButton>
        {item.version && <span className='text-muted-foreground max-sm:hidden'>{item.version}</span>}
        {!single && (
          <Button
            variant='ghost'
            size='xs'
            aria-expanded={open}
            aria-label={`${files.length} files of ${item.name}`}
            onClick={onOpen}
            className='text-muted-foreground'
          >
            {files.length}
            <span className='max-sm:hidden'>files</span>
            <HugeiconsIcon icon={open ? ArrowUp01Icon : ArrowDown01Icon} data-icon='inline-end' />
          </Button>
        )}
        {item.statuses.map(status => (
          <Tooltip key={status}>
            <TooltipTrigger render={<Badge variant='outline' className='max-sm:hidden' />}>
              {STATUS[status].label}
            </TooltipTrigger>
            <TooltipContent>{STATUS[status].about}</TooltipContent>
          </Tooltip>
        ))}
      </Row>
      {open && !single && files.map(file => <FileRow key={file.path} file={file} {...props} />)}
    </>
  );
}

function FileRow({ file, proto, selected, onSelect, onRemove }: RowProps & { file: HostedFile }) {
  const name = nameIn(file);
  return (
    <Row
      label={name}
      files={[file]}
      on={selected.has(file.path) ? 1 : 0}
      onSelect={() => onSelect([file])}
      proto={proto}
      type={TYPE_LABEL[typeOf(file.path)]}
      inside
      actions={[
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
    >
      <Thumb proto={proto} file={file} />
      <NameButton onClick={() => void openFile(proto, file)}>{name}</NameButton>
    </Row>
  );
}

/** The cells every row has. `inside` is one of an item's files. */
function Row({
  label,
  files,
  on,
  onSelect,
  proto,
  type,
  folder,
  inside,
  actions,
  children,
}: {
  label: string;
  files: HostedFile[];
  /** How many of its files are selected. */
  on: number;
  onSelect(): void;
  proto: Prototype;
  type: string;
  folder?: string;
  inside?: boolean;
  actions: ComponentProps<typeof ActionMenu>['groups'];
  children: ReactNode;
}) {
  // What an item is made from is kept for it, so a file of its own that nothing names isn't one to clear.
  const kept = inside && files.every(file => file.made?.needed) && !usesOf(files).length;
  return (
    // "card-wrap" is what the row's menu shows itself on hover of.
    <TableRow className='group/card-wrap' data-state={on ? 'selected' : undefined}>
      <TableCell>
        <Checkbox
          aria-label={`Select ${label}`}
          checked={on === files.length}
          indeterminate={on > 0 && on < files.length}
          onCheckedChange={onSelect}
        />
      </TableCell>
      <TableCell className={cn(inside && 'pl-8')}>
        <div className='flex min-w-0 items-center gap-2'>{children}</div>
      </TableCell>
      <TableCell className='hidden text-muted-foreground md:table-cell'>{type}</TableCell>
      <TableCell className='hidden truncate text-muted-foreground lg:table-cell' title={folder || undefined}>
        {folder}
      </TableCell>
      <TableCell className='hidden text-muted-foreground md:table-cell'>
        {!kept && <UsedIn files={files} proto={proto} />}
      </TableCell>
      <TableCell className='text-right text-muted-foreground tabular-nums'>{weight(sizeOf(files))}</TableCell>
      <TableCell className='py-0'>
        <ActionMenu label={`Actions for ${label}`} placement='row' groups={actions} />
      </TableCell>
    </TableRow>
  );
}

const NameButton = ({ open, onClick, children }: { open?: boolean; onClick(): void; children: string }) => (
  <Button
    variant='link'
    aria-expanded={open}
    onClick={onClick}
    className='h-auto min-w-0 shrink justify-start px-0 text-foreground'
  >
    <span className='truncate'>{children}</span>
  </Button>
);

// The dev server serves src/ at the studio's base (Vite's root is src/).
const src = (proto: Prototype, file: HostedFile) =>
  `${import.meta.env.BASE_URL}prototypes/${proto.contributorKey}/${proto.id}/${file.path.split('/').map(encodeURIComponent).join('/')}`;

function Thumb({ proto, file }: { proto: Prototype; file: HostedFile }) {
  const [failed, setFailed] = useState(false);
  const type = typeOf(file.path);
  return (
    <span className='relative grid h-7 w-11 shrink-0 place-items-center overflow-hidden rounded-sm border bg-muted text-muted-foreground'>
      {type === 'image' && file.here && !failed ? (
        <img
          src={src(proto, file)}
          alt=''
          loading='lazy'
          decoding='async'
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      ) : type === 'video' && file.here && !failed ? (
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
        <HugeiconsIcon icon={ICON[type]} size={14} aria-hidden />
      )}
    </span>
  );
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

function UsedIn({ files, proto }: { files: HostedFile[]; proto: Prototype }) {
  const userOf = useUsers(proto);
  const [first, ...rest] = [
    ...new Map(
      usesOf(files)
        .map(userOf)
        .map(user => [user.name, user]),
    ).values(),
  ];
  if (!first) return <span className='text-muted-foreground'>Not used</span>;
  return (
    <span className='flex min-w-0 items-center gap-1.5'>
      {first.to ? (
        <Link to={first.to as never} className='truncate underline-offset-2 hover:text-foreground hover:underline'>
          {first.name}
        </Link>
      ) : (
        <span className='truncate'>{first.name}</span>
      )}
      {rest.length > 0 && (
        <Tooltip>
          <TooltipTrigger render={<span className='shrink-0' />}>+{rest.length}</TooltipTrigger>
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
  const users = [...new Set(usesOf(its).map(by => userOf(by).name))];
  const reasons = [
    ...new Set(
      its.flatMap(({ made }) =>
        made?.needed ? [`${made.from.name}, ${made.name.toLowerCase()}. ${made.needed}`] : [],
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
          <DialogTitle>Delete {name}?</DialogTitle>
          <DialogDescription>
            {onlyHere.length > 0
              ? `${onlyHere.length === its.length ? (its.length === 1 ? 'It’s' : 'They’re') : `${onlyHere.length} of them ${onlyHere.length === 1 ? 'is' : 'are'}`} only on this computer, so this can’t be undone.`
              : `Your agent can bring ${its.length === 1 ? 'it' : 'them'} back for about ${plural(keepDays, 'day')} after you commit this. Then the stored ${its.length === 1 ? 'copy goes' : 'copies go'}.`}
          </DialogDescription>
        </DialogHeader>
        {(users.length > 0 || reasons.length > 0) && (
          <div className='max-h-56 space-y-2 overflow-y-auto rounded-lg bg-muted/60 p-3 text-xs text-foreground'>
            {users.length > 0 && (
              <p>
                Still used in {users.slice(0, 8).join(', ')}
                {users.length > 8 && ` and ${users.length - 8} more`}, which will be missing something.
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
            {busy ? 'Deleting' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
