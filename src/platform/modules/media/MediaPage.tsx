// A prototype's Media page (/prototypes/<prototype>/media, under Overview in its navigation): the static files it keeps
// outside Git, to see what takes the room and to manage it. Its artifacts are live, and mostly code, so they aren't here.
// Only in a running studio, since a published site has nothing to manage.
//
// It's one table. A row is a thing a person would name, and opens to its files when it's kept as several (items.ts). The
// tabs are the two kinds of thing: captures, saved from the prototype's artifacts, and assets, stored to use in them. The
// columns say what each is and sort it, and the filters are over the same columns, with one more for what needs seeing to.
// The view is in the address, so going to where something is used and back keeps it. Deleting says what would break first.
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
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
  type Prototype,
} from '#studio/data';
import {
  Badge,
  Button,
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
  InputGroupInput,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#studio/components';
import { ActionMenu, PageScroll } from '#studio/ui';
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
    <Head
      label={label}
      sorted={column === id ? (descending ? 'descending' : 'ascending') : undefined}
      onSort={() => {
        const down = column === id ? !descending : largestFirst(id);
        go({ sort: id, order: down ? 'down' : 'up' });
      }}
      className={className}
    />
  );

  return (
    <PageScroll className='flex flex-col'>
      <div className='mx-auto w-full max-w-[72rem] grow px-4 pt-10 pb-20 sm:px-6'>
        <header className='mb-5'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Media</h1>
          <p className='mt-1 text-sm text-muted-foreground'>{VIEWS[view].about}</p>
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
            <Tabs
              value={view}
              onValueChange={next => (
                go({ view: next === 'all' ? undefined : (next as View), folder: undefined }), setSelected(new Set())
              )}
            >
              <TabsList>
                {(Object.keys(VIEWS) as View[]).map(id => (
                  <TabsTrigger key={id} value={id} className='px-2.5'>
                    {VIEWS[id].label}
                    <span className='text-xs font-normal text-muted-foreground tabular-nums'>
                      {items.filter(item => id === 'all' || item.kind === id).length}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className='sticky top-[var(--studio-bar-room,0rem)] z-20 mt-2 flex min-h-12 flex-wrap items-center gap-1.5 bg-background py-2'>
              <InputGroup className='h-8 w-full sm:w-56'>
                <InputGroupAddon>
                  <HugeiconsIcon icon={Search01Icon} size={14} aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  type='search'
                  aria-label='Search media'
                  placeholder='Search'
                  value={words}
                  onChange={event => {
                    setWords(event.target.value);
                    go({ q: event.target.value || undefined });
                  }}
                />
              </InputGroup>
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
                <Button
                  variant='secondary'
                  size='sm'
                  onClick={() => go({ from: undefined })}
                  aria-label='Show everything'
                >
                  From {artifactLabel(from, proto)}
                  <HugeiconsIcon icon={Cancel01Icon} data-icon='inline-end' />
                </Button>
              )}
              {narrowed && (
                <Button variant='ghost' size='sm' onClick={clear}>
                  Clear
                </Button>
              )}
              <p className='ml-auto text-xs whitespace-nowrap text-muted-foreground tabular-nums' role='status'>
                {narrowed
                  ? `${shown.length.toLocaleString()} of ${plural(inView.length, 'item')}`
                  : plural(shown.length, 'item')}{' '}
                · {weight(sizeOf(everything))}
              </p>
            </div>
            {search.usage?.join() === 'unused' && (
              <p className='pb-2 text-xs text-muted-foreground'>
                Nothing in this studio uses these. Something outside it, such as your website, still could.
              </p>
            )}
            {shown.length ? (
              <table className='w-full table-fixed text-xs'>
                <TableHeader>
                  <tr>
                    <TableHead className={cn(HEAD, 'w-8 pl-0')}>
                      <Check
                        on={chosen.length === everything.length}
                        some={chosen.length > 0}
                        label='Select all'
                        onClick={() => setSelected(new Set(chosen.length ? [] : everything.map(file => file.path)))}
                      />
                    </TableHead>
                    {head('name', 'Name')}
                    {head('type', 'Type', 'hidden w-20 md:table-cell')}
                    {head('folder', 'Folder', 'hidden w-36 lg:table-cell')}
                    {head('usage', 'Used in', 'hidden w-52 md:table-cell')}
                    {head('size', 'Size', 'w-20 text-right')}
                    <TableHead className={cn(HEAD, 'w-10')}>
                      <span className='sr-only'>Actions</span>
                    </TableHead>
                  </tr>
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
              </table>
            ) : (
              <Nothing title='Nothing matches'>Try another word, or clear the filters.</Nothing>
            )}
            {shown.length > room && <More onNear={() => setRoom(room + PAGE)} />}
          </>
        )}
      </div>
      {chosen.length > 0 && (
        <div className='pointer-events-none sticky bottom-4 z-20 flex justify-center px-4'>
          <div
            role='toolbar'
            aria-label='Selected files'
            className='pointer-events-auto flex items-center gap-1.5 rounded-xl surface-overlay py-1.5 pr-1.5 pl-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-150 motion-reduce:animate-none'
          >
            <span className='mr-1 text-sm whitespace-nowrap text-foreground tabular-nums'>
              {plural(chosen.length, 'file')} selected<span className='max-sm:hidden'> · {weight(sizeOf(chosen))}</span>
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
    <div role='status' aria-label='Looking through its files'>
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} className='flex h-11 items-center gap-3 border-b border-border/60'>
          <span className='h-7 w-11 rounded bg-muted' />
          <span className='h-3 w-40 rounded bg-muted' />
        </div>
      ))}
    </div>
  );
}

function Nothing({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Empty className='mt-2 border border-dashed'>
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
      <DropdownMenuTrigger render={<Button variant={chosen.length ? 'secondary' : 'outline'} size='sm' />}>
        {label}
        {chosen.length > 0 && (
          <span className='max-w-32 truncate text-muted-foreground'>
            {chosen.length === 1 ? name(chosen[0]!) : chosen.length}
          </span>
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

// The head stays under the toolbar as the rows scroll. A line drawn inside it, since a stuck cell leaves its border behind.
const HEAD =
  'sticky top-[calc(var(--studio-bar-room,0rem)+3rem)] z-10 h-8 bg-background text-xs text-muted-foreground shadow-[inset_0_-1px_var(--border)] max-lg:static';

function Head({
  label,
  sorted,
  onSort,
  className,
}: {
  label: string;
  sorted?: 'ascending' | 'descending';
  onSort(): void;
  className?: string;
}) {
  return (
    <TableHead aria-sort={sorted ?? 'none'} className={cn(HEAD, className)}>
      <button
        type='button'
        onClick={onSort}
        className={cn(
          'group/sort inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
          sorted && 'text-foreground',
        )}
      >
        {label}
        <HugeiconsIcon
          icon={sorted === 'ascending' ? ArrowUp02Icon : ArrowDown02Icon}
          size={12}
          aria-hidden
          className={cn(
            !sorted && 'opacity-0 group-hover/sort:opacity-50',
            className?.includes('text-right') && 'order-first',
          )}
        />
      </button>
    </TableHead>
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
      <TableRow className={cn(ROW, 'h-10 *:py-1', on > 0 && 'bg-muted/50')}>
        <TableCell className='pl-0'>
          <Check on={on === files.length} some={on > 0} label={`Select ${item.name}`} onClick={() => onSelect(files)} />
        </TableCell>
        <TableCell>
          <div className='flex min-w-0 items-center gap-2.5'>
            <Thumb proto={proto} file={face} />
            <button
              type='button'
              aria-expanded={single ? undefined : open}
              onClick={() => (single ? void openFile(proto, files[0]!) : onOpen())}
              className='flex min-w-0 items-center gap-1.5 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring'
            >
              <span className='truncate text-sm font-medium text-foreground'>{item.name}</span>
              {item.version && <span className='shrink-0 text-muted-foreground'>{item.version}</span>}
              {!single && (
                <span className='flex shrink-0 items-center gap-0.5 text-muted-foreground'>
                  {files.length}
                  <span className='max-sm:sr-only'> files</span>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={12}
                    aria-hidden
                    className={cn(
                      'transition-transform duration-150 motion-reduce:transition-none',
                      open && 'rotate-90',
                    )}
                  />
                </span>
              )}
            </button>
            {item.statuses.map(status => (
              <Tooltip key={status}>
                <TooltipTrigger render={<Badge variant='outline' className='max-sm:hidden' />}>
                  {STATUS[status].label}
                </TooltipTrigger>
                <TooltipContent>{STATUS[status].about}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TableCell>
        <TableCell className='hidden text-muted-foreground md:table-cell'>{TYPE_LABEL[item.type]}</TableCell>
        <TableCell className='hidden truncate text-muted-foreground lg:table-cell' title={item.folder || undefined}>
          {item.folder}
        </TableCell>
        <TableCell className='hidden text-muted-foreground md:table-cell'>
          <UsedIn files={files} proto={proto} />
        </TableCell>
        <TableCell className='text-right text-muted-foreground tabular-nums'>{weight(item.size)}</TableCell>
        <TableCell className='py-0 text-right'>
          <ActionMenu
            label={`Actions for ${item.name}`}
            placement='row'
            groups={[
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
              [
                onRemove && {
                  label: 'Delete',
                  icon: Delete02Icon,
                  destructive: true,
                  onSelect: () => onRemove(files),
                },
              ],
            ]}
          />
        </TableCell>
      </TableRow>
      {open && !single && files.map(file => <FileRow key={file.path} file={file} {...props} />)}
    </>
  );
}
// "card-wrap" is what an item's menu shows itself on hover of.
const ROW = 'group/card-wrap border-border/60 has-aria-expanded:bg-transparent';

function FileRow({ file, proto, selected, onSelect, onRemove }: RowProps & { file: HostedFile }) {
  const on = selected.has(file.path);
  const name = nameIn(file);
  return (
    <TableRow className={cn(ROW, 'h-9', on && 'bg-muted/50')}>
      <TableCell className='py-1 pl-0'>
        <Check on={on} label={`Select ${name}`} onClick={() => onSelect([file])} />
      </TableCell>
      <TableCell className='py-1 pl-8'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <Thumb proto={proto} file={file} small />
          <button
            type='button'
            onClick={() => void openFile(proto, file)}
            className='min-w-0 truncate rounded-sm text-left text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
          >
            {name}
          </button>
        </div>
      </TableCell>
      <TableCell className='hidden py-1 text-muted-foreground md:table-cell'>{TYPE_LABEL[typeOf(file.path)]}</TableCell>
      <TableCell className='hidden py-1 lg:table-cell' />
      <TableCell className='hidden py-1 text-muted-foreground md:table-cell'>
        {!(file.made?.needed && !usesOf([file]).length) && <UsedIn files={[file]} proto={proto} />}
      </TableCell>
      <TableCell className='py-1 text-right text-muted-foreground tabular-nums'>{weight(file.size)}</TableCell>
      <TableCell className='py-0 text-right'>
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
      </TableCell>
    </TableRow>
  );
}

// The dev server serves src/ at the studio's base (Vite's root is src/).
const src = (proto: Prototype, file: HostedFile) =>
  `${import.meta.env.BASE_URL}prototypes/${proto.contributorKey}/${proto.id}/${file.path.split('/').map(encodeURIComponent).join('/')}`;

function Thumb({ proto, file, small }: { proto: Prototype; file: HostedFile; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const type = typeOf(file.path);
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-[4px] bg-muted text-muted-foreground ring-1 ring-foreground/10',
        small ? 'h-6 w-9' : 'h-7 w-11',
      )}
    >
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
        <HugeiconsIcon icon={ICON[type]} size={small ? 12 : 14} aria-hidden />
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
  if (!first) return <span className='text-muted-foreground/70'>Not used</span>;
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
