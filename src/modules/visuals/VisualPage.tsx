// A project's own page, beside its navigation, which lists All visuals and then the project's visuals (nav.tsx).
//
// - At the project's address (/visuals/<project>) it shows All visuals: a contact sheet, every visual in an equal cell at
//   its pick (or, with none yet, its newest version, marked), in the project's order, to judge the set together. A
//   project of one visual opens that visual.
// - At a version's address (/visuals/<project>/<visual>/v03) it shows that visual in three layers, each with one job. The
//   header names the visual, with Tune in its corner. The stage plays the version at its true shape. The versions panel
//   is the review's control plane, built like an effect chain: newest first after a Next slot, each version a device
//   (a title bar over its thumbnail) with the one on stage carrying its tools (Pick, Reject, Compare), and
//   each version's direction a note in its title bar. A filter narrows it, any version folds to a
//   strip, and it can be dragged taller within bounds. Keys do the routine: ← newer, → older, P S X U flag, C compare,
//   D direction. Flags and notes show at once and save to _iterations.json through the module's route (server.ts).
//
// Performance: only the stage plays; thumbnails are still; contact sheet cells play while pointed at.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactElement } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Image02Icon,
  LayoutTwoColumnIcon,
  Note01Icon,
  SlidersHorizontalIcon,
} from '@hugeicons/core-free-icons';
import type { Artifact, Prototype } from '#studio/data';
import { callModule, canChangePrototype, contribution, useManifest, useMe } from '#studio/data';
import { cn } from '#studio/runtime';
import {
  Button,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  toast,
} from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { Live, StatusGlyph, data, leadOf, visualsOf, useSize, versionHref, versionName, visualHref } from './shared.tsx';
import { STATUSES, type Status, type Visual, type VisualProject, type VisualVersion } from './visuals.ts';

// The flags a creative director sets while reviewing, with their keys. A version with none is still being explored.
const FLAGS: { status: Exclude<Status, 'exploring'>; label: string; key: string; icon: IconSvgElement; on: string }[] = [
  // A set flag reads quietly at title-bar size: a light ground and the icon at full strength (Pick in its blue).
  { status: 'selected', label: 'Pick', key: 'P', icon: CheckmarkCircle02Icon, on: 'bg-info text-info-foreground' },
  { status: 'rejected', label: 'Reject', key: 'X', icon: Cancel01Icon, on: 'bg-muted text-foreground' },
];
const LABEL: Record<Status, string> = {
  exploring: 'In the running',
  selected: 'Picked',
  rejected: 'Rejected',
};

// Changes one version's status or note through the module's own route (server.ts), which edits only that version's entry
// in _iterations.json, so whatever an agent wrote to the others stays.
const saveRecord = (project: string, version: string, change: { status?: Status; note?: string }) =>
  callModule('visuals', 'record', { project, version, ...change });

function useSave(proto: Prototype) {
  return async (studioId: string, change: { status?: Status; note?: string }) => {
    try {
      await saveRecord(proto.id, studioId, change);
      return true;
    } catch (error) {
      toast.add({ title: `Couldn't save: ${(error as Error).message}` });
      return false;
    }
  };
}

// One version drawn to fit a box at its true shape.
function Fitted({
  visual,
  version,
  proto,
  box,
  still,
  className,
}: {
  visual: Visual;
  version: VisualVersion;
  proto: Prototype;
  box: { width: number; height: number };
  still: boolean;
  className?: string;
}) {
  const format = FORMATS[version.format];
  const scale = Math.min(box.width / format.width, box.height / format.height);
  const item = proto.artifacts.find(a => a.studioId === version.studioId);
  const width = Math.max(0, format.width * scale);
  const height = Math.max(0, format.height * scale);
  return (
    <div
      className={cn('shrink-0 overflow-hidden rounded-[10px] bg-muted/50 ring-1 ring-foreground/[0.07]', className)}
      style={{ width, height }}
    >
      {item && width > 0 && (
        <Live visual={visual} version={version} origin={{ proto, item }} width={width} height={height} still={still} />
      )}
    </div>
  );
}

export function VisualPage({ proto, item }: { proto: Prototype; item?: Artifact }) {
  const manifest = useManifest();
  const index = data(manifest);
  const project = index?.projects.find(p => p.id === proto.id);
  const visuals = index && project ? visualsOf(index, project).filter(p => p.versions.length) : [];
  const opened = item && visuals.find(p => p.versions.some(v => v.path === item.path));
  if (!index || !project) return null;
  if (opened) return <VisualDetail key={opened.id} project={project} visual={opened} item={item!} proto={proto} />;
  return <ProjectPage project={project} visuals={visuals} proto={proto} />;
}

// ─── All visuals ──────────────────────────────────────────────────────────────────────────────────────────────────────

// Cells are all one size, so the eye compares the visuals, not their tiles. Each visual fits inside its cell at its true
// shape, on a quiet ground.
const CELL_MIN = 260;
const CELL_GAP = 20;
const CELL_RATIO = 3 / 4;

function Cell({ visual, proto, width }: { visual: Visual; proto: Prototype; width: number }) {
  const [playing, setPlaying] = useState(false);
  const version = leadOf(visual);
  const height = width * CELL_RATIO;
  return (
    <Link
      to={versionHref(visual) as never}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => setPlaying(false)}
      onFocus={() => setPlaying(true)}
      onBlur={() => setPlaying(false)}
      className='group block min-w-0 rounded-xl outline-none'
      data-cell
    >
      <div
        className='grid place-items-center rounded-xl bg-muted/40 ring-1 ring-foreground/[0.04] transition-[box-shadow] group-hover:ring-foreground/15 group-focus-visible:ring-2 group-focus-visible:ring-ring'
        style={{ height }}
      >
        <Fitted
          visual={visual}
          version={version}
          proto={proto}
          box={{ width: width - 40, height: height - 40 }}
          still={!playing}
          className='rounded-md shadow-sm'
        />
      </div>
      <div className='mt-2 flex items-baseline gap-2 px-0.5'>
        <span className='min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground'>{visual.name}</span>
        <span className='shrink-0 text-xs text-muted-foreground tabular-nums'>
          {visual.selected ? versionName(version) : 'No pick yet'}
        </span>
      </div>
      <div className='truncate px-0.5 text-xs leading-5 text-muted-foreground' title={visual.title}>
        {visual.title}
      </div>
    </Link>
  );
}

const NOTE =
  'inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';

function ProjectPage({ project, visuals, proto }: { project: VisualProject; visuals: Visual[]; proto: Prototype }) {
  const [area, { width }] = useSize<HTMLDivElement>();
  const columns = Math.max(1, Math.floor((width + CELL_GAP) / (CELL_MIN + CELL_GAP)));
  const cell = (width - CELL_GAP * (columns - 1)) / columns;
  const undecided = visuals.filter(v => !v.selected);
  // Arrow keys move across the sheet as they would in a grid of photos.
  const move = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns } as Record<string, number>)[event.key];
    if (!step) return;
    const cells = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-cell]')];
    const at = cells.indexOf(document.activeElement as HTMLElement);
    const next = cells[at < 0 ? 0 : at + step];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-[1152px] px-6 pt-8 pb-16'>
        {/* What the project is, then only what asks for action: the visuals still to decide. With nothing to do, just the
            heading and the line. */}
        <header className='mb-6'>
          <h1 className='text-lg font-semibold tracking-tight text-foreground'>Overview</h1>
          {project.line && <p className='mt-0.5 text-sm text-muted-foreground'>{project.line}</p>}
          {undecided.length > 0 && (
            <ul className='mt-3 flex flex-col gap-1'>
              {undecided.length > 0 && (
                <li>
                  <Link to={visualHref(undecided[0]!) as never} className={NOTE}>
                    <StatusGlyph status='exploring' size={11} className='shrink-0' />
                    {undecided.length === 1
                      ? `${undecided[0]!.name} has no pick yet`
                      : `${undecided.length} visuals have no pick yet, starting with ${undecided[0]!.name}`}
                    <span aria-hidden>→</span>
                  </Link>
                </li>
              )}
            </ul>
          )}
        </header>
        {!visuals.length && (
          // A new project: what a visual is, and the step that makes the first one. Visuals are drawn by an agent with real
          // content (the Visuals skill), so the step is a prompt to hand it.
          <Empty className='border border-dashed'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={Image02Icon} />
              </EmptyMedia>
              <EmptyTitle>No visuals yet</EmptyTitle>
              <EmptyDescription>
                A visual is one image at one format, such as a case study’s card or one of its scenes, made better version
                by version. Add the first with New visual, the + beside Visuals, or ask your agent for it.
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
        <div
          ref={area}
          onKeyDown={move}
          className='grid'
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: CELL_GAP, rowGap: CELL_GAP + 8 }}
        >
          {width > 0 && visuals.map(p => <Cell key={p.id} visual={p} proto={proto} width={cell} />)}
        </div>
      </div>
    </main>
  );
}

// ─── A visual ─────────────────────────────────────────────────────────────────────────────────────────────────────────

// A choice remembered in this browser, such as whether the versions panel is open.
function useRemembered(key: string, initial: boolean) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initial : stored === 'true';
    } catch {
      return initial;
    }
  });
  const change = (next: boolean) => {
    setValue(next);
    try {
      localStorage.setItem(key, String(next));
    } catch {}
  };
  return [value, change] as const;
}

// A size remembered in this browser, such as the versions panel's height.
function useRememberedSize(key: string, initial: number) {
  const [value, setValue] = useState(() => {
    try {
      const stored = Number(localStorage.getItem(key));
      return Number.isFinite(stored) && stored > 0 ? stored : initial;
    } catch {
      return initial;
    }
  });
  const remember = (next: number) => {
    try {
      localStorage.setItem(key, String(Math.round(next)));
    } catch {}
  };
  return [value, setValue, remember] as const;
}

const quiet =
  'grid shrink-0 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none';

function Tip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side='top'>{label}</TooltipContent>
    </Tooltip>
  );
}

// The sheet for writing one version's direction, the note on what to change in the version after it. It opens above the
// panel; saving with ⌘↵ also copies a prompt for the agent to make the next version from that one.
function DirectionSheet({
  project,
  visual,
  from,
  onClose,
  onSave,
}: {
  project: VisualProject;
  visual: Visual;
  from: VisualVersion;
  onClose: () => void;
  onSave: (note: string) => Promise<void>;
}) {
  const [note, setNote] = useState(from.note ?? '');
  useEffect(() => setNote(from.note ?? ''), [from.studioId, from.note]);
  // It closes on Esc, its close button, or a click anywhere outside it. A click on what opened a direction is left to
  // that control, which toggles it.
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || sheet.current?.contains(target) || target.closest('[data-direction-trigger]')) return;
      onClose();
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [onClose]);
  const next = `v${String(visual.versions.length + 1).padStart(2, '0')}`;
  const name = versionName(from);
  const prompt = (text: string) =>
    `Make ${next} of "${visual.title}", a visual in the project ${project.title} (src/visuals/${visual.id}/), from ${name}${
      text ? `: ${text}` : '.'
    } Read the project's documents first, if it has any.`;
  const save = async (copy: boolean) => {
    const text = note.trim();
    if (text !== (from.note ?? '')) await onSave(text);
    if (copy) await navigator.clipboard.writeText(prompt(text)).then(() => toast.add({ title: `Prompt for ${next} copied` }));
    onClose();
  };
  return (
    <div
      ref={sheet}
      role='dialog'
      aria-label={`Direction from ${name}`}
      className='absolute bottom-full left-2 z-20 mb-2 w-[min(420px,calc(100%-16px))] origin-bottom-left rounded-xl border border-border bg-popover p-3 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150 ease-out motion-reduce:animate-none'
    >
      <div className='mb-2 flex items-start gap-2'>
        <p className='min-w-0 flex-1 text-xs text-muted-foreground'>
          Direction from {name}. Copying the prompt asks the agent for {next}, made from {name}.
        </p>
        <Tip label='Close (Esc)'>
          <button type='button' aria-label='Close' onClick={onClose} className={cn(quiet, '-mt-1 -mr-1 size-6')}>
            <HugeiconsIcon icon={Cancel01Icon} size={14} />
          </button>
        </Tip>
      </div>
      <Textarea
        autoFocus
        aria-label={`Direction from ${name}`}
        value={note}
        onChange={e => setNote(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            onClose();
          }
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void save(true);
        }}
        placeholder='What works, and what to change next'
        className='min-h-[72px] resize-none text-sm'
        rows={3}
      />
      <div className='mt-2 flex items-center justify-end gap-2'>
        <Button variant='ghost' size='sm' onClick={() => void save(false)}>
          Save
        </Button>
        <Button size='sm' onClick={() => void save(true)}>
          Save and copy prompt <span className='opacity-60'>⌘↵</span>
        </Button>
      </div>
    </div>
  );
}

// The versions panel, built like an effect chain: each version is a card (a title bar over its thumbnail), the one on
// stage carries its own tools in its title bar, and a version's direction for the next one is a note in its title bar. The newest version leads, right after a Next slot for the version still to make; older ones run to
// the right. A filter narrows the chain, and any version folds to a strip (rejected ones start folded).
//
// The panel's height, in pixels: where it opens, its smallest, and its largest (also kept under 45% of the window).
const PANEL_DEFAULT = 200;
const PANEL_MIN = 160;
const PANEL_MAX = 360;
// Its toolbar, the chain's room above and below its devices, and a device's title bar.
const TOOLBAR = 30;
const CHAIN_PAD = 8;
const TITLE = 24;
// A folded version's width, and every open card's least width: the same for all, so the one on stage is marked by its
// outline alone and its tools still fit when the panel is small.
const FOLDED = 28;
const CARD_MIN = 156;
// How long the pointer rests on a chip in the folded line before its preview shows.
const PEEK_DELAY = 700;
// Every card in the chain (a version, a folded version, the Next slot) has the same frame and title bar, so the chain
// reads as one row of equal parts.
const CARD = 'flex shrink-0 flex-col overflow-hidden rounded-[10px] border border-border bg-card outline-none transition-colors';
const CARD_TITLE = 'flex shrink-0 items-center gap-1.5 border-b border-border px-2';

// The toolbar's status chips, one per status with its count. They filter: clicking one shows only the versions with that
// status (the one on stage and a pinned one always show), and clicking it again shows them all. Remembered per browser.
const CHIPS: { status: Status; label: string }[] = [
  { status: 'exploring', label: 'In the running' },
  { status: 'selected', label: 'Picked' },
  { status: 'rejected', label: 'Rejected' },
];

function useStatusFilter() {
  const key = 'visuals:versions-only';
  const [only, setOnly] = useState<Status | null>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored && (STATUSES as readonly string[]).includes(stored) ? (stored as Status) : null;
    } catch {
      return null;
    }
  });
  const choose = (status: Status) =>
    setOnly(was => {
      const next = was === status ? null : status;
      try {
        if (next) localStorage.setItem(key, next);
        else localStorage.removeItem(key);
      } catch {}
      return next;
    });
  return [only, choose] as const;
}

function Versions({
  project,
  visual,
  proto,
  current,
  pinned,
  editable,
  onCompare,
  onCompareWith,
  onSetStatus,
  directing,
  onDirecting,
  onFlag,
  onNote,
  onPick,
}: {
  project: VisualProject;
  visual: Visual;
  proto: Prototype;
  current: VisualVersion;
  pinned?: VisualVersion;
  editable: boolean;
  /** Pins the version on stage to compare with the next one picked, or stops comparing. */
  onCompare: () => void;
  /** Pins this version beside the one on stage. */
  onCompareWith: (version: VisualVersion) => void;
  onSetStatus: (version: VisualVersion, status: Status) => void;
  /** The version whose direction is being written, if any. */
  directing: string | null;
  onDirecting: (studioId: string | null) => void;
  onFlag: (status: Status) => void;
  onNote: (version: VisualVersion, note: string) => Promise<void>;
  onPick: (version: VisualVersion) => void;
}) {
  const [open, setOpen] = useRemembered('visuals:versions', true);
  const versions = visual.versions;
  const latest = versions.at(-1)!;
  const [only, chooseStatus] = useStatusFilter();
  // Folding is per version and lasts while you're here: rejected versions start folded, and any can be folded or opened.
  const [foldedIds, setFoldedIds] = useState<Record<string, boolean>>({});
  const isFolded = (v: VisualVersion) =>
    v.studioId !== current.studioId && v.studioId !== pinned?.studioId && (foldedIds[v.studioId] ?? v.status === 'rejected');
  const toggleFold = (v: VisualVersion) => setFoldedIds(was => ({ ...was, [v.studioId]: !isFolded(v) }));
  const canFold = (v: VisualVersion) => v.studioId !== current.studioId && v.studioId !== pinned?.studioId;
  // The open panel's height: drag its top edge (or focus it and use the arrow keys) to give the chain more room while
  // reviewing, within bounds; double-click it to go back to where it opens. Everything in the chain grows with it.
  const [height, setHeight, rememberHeight] = useRememberedSize('visuals:versions-height', PANEL_DEFAULT);
  const [dragging, setDragging] = useState(false);
  const panelMax = () => Math.max(PANEL_MIN, Math.min(PANEL_MAX, Math.round(window.innerHeight * 0.45)));
  const resize = (next: number) => {
    const clamped = Math.min(panelMax(), Math.max(PANEL_MIN, Math.round(next)));
    setHeight(clamped);
    return clamped;
  };
  const chain = useRef<HTMLOListElement>(null);
  // Keep the version on stage in view as you step, by scrolling the chain sideways only. (scrollIntoView would also scroll
  // the panel's clipping layer, and with the panel folded that pushes its one line out of sight.)
  useLayoutEffect(() => {
    const list = chain.current;
    const card = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!open || !list || !card) return;
    const left = card.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    const right = left + card.offsetWidth;
    if (left < list.scrollLeft + 12) list.scrollLeft = left - 12;
    else if (right > list.scrollLeft + list.clientWidth - 12) list.scrollLeft = right - list.clientWidth + 12;
  }, [current.studioId, open]);
  const shownHeight = Math.max(PANEL_MIN, Math.min(height, typeof window === 'undefined' ? height : panelMax()));
  // Everything in the chain is sized from the thumbnails' height, so it scales as one visual rather than reflowing.
  const H = Math.max(40, shownHeight - TOOLBAR - CHAIN_PAD * 2 - TITLE - 2);
  // The even gap between cards, scaled with them.
  const gap = Math.round(Math.min(14, Math.max(8, H * 0.08)));
  const copy = (text: string, title: string) => void navigator.clipboard.writeText(text).then(() => toast.add({ title }));
  const keep = (v: VisualVersion) => !only || v.status === only;
  // Newest first. A version the filter hides still shows when it's on stage or pinned.
  const ordered = [...versions].reverse();
  const shown = ordered.filter(v => keep(v) || v.studioId === current.studioId || v.studioId === pinned?.studioId);
  const editingFrom = directing ? versions.find(v => v.studioId === directing) : undefined;
  const name = versionName(current);

  const tools = (
    <div className='flex items-center' role='group' aria-label={`Flag ${name}`}>
      {FLAGS.map(flag => {
        const on = current.status === flag.status;
        return (
          <Tip key={flag.status} label={`${flag.label} (${flag.key})`}>
            <button
              type='button'
              aria-pressed={on}
              aria-label={flag.label}
              disabled={!editable}
              onClick={event => {
                event.stopPropagation();
                onFlag(on ? 'exploring' : flag.status);
              }}
              className={cn(quiet, 'size-[22px]', on && flag.on, on && 'hover:bg-[inherit] hover:text-[inherit]')}
            >
              <HugeiconsIcon icon={flag.icon} size={13} strokeWidth={on ? 2 : 1.5} />
            </button>
          </Tip>
        );
      })}
      {versions.length > 1 && (
        <Tip label={pinned ? `Stop comparing with ${versionName(pinned)} (Esc)` : 'Compare (C)'}>
          <button
            type='button'
            aria-pressed={Boolean(pinned)}
            aria-label={pinned ? 'Stop comparing' : 'Compare'}
            onClick={event => {
              event.stopPropagation();
              onCompare();
            }}
            className={cn(quiet, 'ml-0.5 size-[22px]', pinned && 'bg-muted text-foreground')}
          >
            <HugeiconsIcon icon={LayoutTwoColumnIcon} size={13} strokeWidth={pinned ? 2 : 1.5} />
          </button>
        </Tip>
      )}
    </div>
  );

  // A version's right-click menu, the same on its card and on its chip in the folded line.
  const menuFor = (version: VisualVersion) => {
    const on = version.studioId === current.studioId;
    const held = version.studioId === pinned?.studioId;
    const folded = isFolded(version);
    const label = `${versionName(version)}, ${LABEL[version.status]}`;
    return (
      <ContextMenuContent className='min-w-48'>
        <ContextMenuGroup>
          <ContextMenuLabel>{label}</ContextMenuLabel>
          {!on && <ContextMenuItem onClick={() => onPick(version)}>Open</ContextMenuItem>}
          {!on && <ContextMenuItem onClick={() => onCompareWith(version)}>Compare with {name}</ContextMenuItem>}
          {!on && !held && (
            <ContextMenuItem onClick={() => toggleFold(version)}>{folded ? 'Unfold' : 'Fold'}</ContextMenuItem>
          )}
        </ContextMenuGroup>
        {editable && (
          <>
            <ContextMenuSeparator />
            {FLAGS.map(flag => (
              <ContextMenuCheckboxItem
                key={flag.status}
                checked={version.status === flag.status}
                onCheckedChange={checked => onSetStatus(version, checked ? flag.status : 'exploring')}
              >
                {flag.label}
                {on && <ContextMenuShortcut>{flag.key}</ContextMenuShortcut>}
              </ContextMenuCheckboxItem>
            ))}
            <ContextMenuSeparator />
            <ContextMenuItem onClick={() => onDirecting(version.studioId)}>
              {version.note ? 'Edit direction' : 'Add direction'}
              {on && <ContextMenuShortcut>D</ContextMenuShortcut>}
            </ContextMenuItem>
          </>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem
          onClick={() =>
            copy(new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + versionHref(visual, version), window.location.origin).href, 'Link copied')
          }
        >
          Copy link
        </ContextMenuItem>
        <ContextMenuItem onClick={() => copy(`src/visuals/${project.id}/${version.path}`, 'File path copied')}>
          Copy file path
        </ContextMenuItem>
      </ContextMenuContent>
    );
  };

  return (
    // Both states stay mounted: the panel's height eases between them while each fades, so opening and closing it
    // doesn't jump. The hidden one is inert.
    <section
      aria-label='Versions'
      className={cn('relative shrink-0 border-t border-border', !dragging && 'transition-[height] duration-200 ease-out motion-reduce:transition-none')}
      style={{ height: (open ? shownHeight : 32) + 1 }}
    >
      {/* The resize handle, the same as the sidebar's (SectionNav): a thin strip over the top border that lights the border
          on hover, focus and while dragging; the resize cursor holds everywhere while dragging; double-click resets; arrows
          step (Shift for more), Home and End go to the limits, Enter resets. */}
      {open && (
        <div
          role='separator'
          aria-orientation='horizontal'
          aria-label='Resize versions'
          aria-valuemin={PANEL_MIN}
          aria-valuemax={PANEL_MAX}
          aria-valuenow={shownHeight}
          title='Drag to resize. Double-click to reset.'
          tabIndex={0}
          onPointerDown={event => {
            if (event.button !== 0) return;
            event.preventDefault();
            const start = { y: event.clientY, height: shownHeight };
            setDragging(true);
            document.body.style.cursor = 'row-resize';
            document.body.style.userSelect = 'none';
            const move = (e: PointerEvent) => resize(start.height + start.y - e.clientY);
            const up = (e: PointerEvent) => {
              rememberHeight(resize(start.height + start.y - e.clientY));
              setDragging(false);
              document.body.style.cursor = '';
              document.body.style.userSelect = '';
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              window.removeEventListener('pointercancel', up);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
          }}
          onDoubleClick={() => rememberHeight(resize(PANEL_DEFAULT))}
          onKeyDown={event => {
            const step = event.shiftKey ? 24 : 8;
            const next = {
              ArrowUp: shownHeight + step,
              ArrowDown: shownHeight - step,
              Home: PANEL_MIN,
              End: PANEL_MAX,
              Enter: PANEL_DEFAULT,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            event.stopPropagation();
            rememberHeight(resize(next));
          }}
          className={cn(
            'absolute inset-x-0 top-0 z-10 h-1.5 -translate-y-1/2 cursor-row-resize touch-none',
            'after:absolute after:inset-x-0 after:top-1/2 after:h-px after:transition-colors',
            'hover:after:bg-ring focus-visible:outline-none focus-visible:after:bg-ring',
            dragging && 'after:bg-ring',
          )}
        />
      )}
      {editingFrom && editable && (
        <DirectionSheet
          project={project}
          visual={visual}
          from={editingFrom}
          onClose={() => onDirecting(null)}
          onSave={note => onNote(editingFrom, note)}
        />
      )}
      <div className='absolute inset-0 overflow-hidden'>
        {/* Folded: one line that still does the job. The version on stage in a fixed slot (so nothing after it moves when
            its status changes) with its tools, then a chip per version, newest first: hover one for a preview, click to
            open it, right-click for its menu. */}
        <div
          inert={open}
          className={cn('absolute inset-x-0 top-0 transition-opacity duration-150 motion-reduce:transition-none', open ? 'opacity-0' : 'opacity-100 delay-75')}
        >
          <div className='flex h-8 items-center gap-2 px-2'>
            <Tip label='Show versions'>
              <button type='button' aria-expanded={false} aria-label='Show versions' onClick={() => setOpen(true)} className={cn(quiet, 'size-6')}>
                <HugeiconsIcon icon={ArrowDown01Icon} size={14} className='rotate-180' />
              </button>
            </Tip>
            <span className='flex w-[128px] shrink-0 items-center gap-1.5'>
              <StatusGlyph status={current.status} size={10} className='shrink-0' />
              <span className='text-xs font-semibold text-foreground tabular-nums'>{name}</span>
              <span className='truncate text-xs text-muted-foreground'>{LABEL[current.status]}</span>
            </span>
            {tools}
            <span aria-hidden className='mx-1 h-4 w-px shrink-0 bg-border' />
            <ol
              aria-label='Versions'
              className='-my-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]'
              onWheel={e => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY;
              }}
            >
              {/* Previews wait for a pause on a chip and don't chain from one chip to the next, so clicking back and forth
                  stays quick; resting on a chip still shows it. */}
              <TooltipProvider delay={PEEK_DELAY} timeout={0}>
              {ordered.map(v => {
                const on = v.studioId === current.studioId;
                const format = FORMATS[v.format];
                const peek = { width: 176, height: (176 * format.height) / format.width };
                return (
                  <li key={v.studioId} className='flex shrink-0'>
                    <ContextMenu>
                      <ContextMenuTrigger className='flex'>
                        <Tooltip>
                          <TooltipTrigger
                            closeOnClick
                            render={
                              <button
                                type='button'
                                aria-current={on ? 'true' : undefined}
                                aria-label={`${versionName(v)}, ${LABEL[v.status]}`}
                                onClick={() => !on && onPick(v)}
                                className={cn(
                                  'flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                                  on ? 'bg-muted font-medium text-foreground ring-1 ring-foreground/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                              >
                                <StatusGlyph status={v.status} size={9} className='shrink-0' />
                                {versionName(v)}
                              </button>
                            }
                          />
                          <TooltipContent side='top' className='w-[192px] max-w-none flex-col items-stretch gap-1.5 p-2'>
                            {!open && (
                              <Fitted visual={visual} version={v} proto={proto} box={peek} still className='rounded-[6px] ring-0' />
                            )}
                            <span className='flex items-center gap-1.5'>
                              <span className='font-medium tabular-nums'>{versionName(v)}</span>
                              <span className='opacity-70'>{LABEL[v.status]}</span>
                            </span>
                            {v.note && <span className='leading-snug opacity-80'>Next: {v.note}</span>}
                          </TooltipContent>
                        </Tooltip>
                      </ContextMenuTrigger>
                      {menuFor(v)}
                    </ContextMenu>
                  </li>
                );
              })}
              </TooltipProvider>
            </ol>
          </div>
        </div>
        {/* Open: a toolbar over the chain. */}
        <div
          inert={!open}
          className={cn('absolute inset-x-0 top-0 transition-opacity duration-150 motion-reduce:transition-none', open ? 'opacity-100 delay-75' : 'opacity-0')}
        >
          <div className='flex items-center gap-2 px-2' style={{ height: TOOLBAR }}>
            <Tip label='Hide versions'>
              <button type='button' aria-expanded aria-label='Hide versions' onClick={() => setOpen(false)} className={cn(quiet, 'size-6')}>
                <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
              </button>
            </Tip>
            <span className='text-xs font-medium text-foreground'>Versions</span>
            <span className='text-xs text-muted-foreground tabular-nums'>
              {shown.length === versions.length ? versions.length : `${shown.length} of ${versions.length}`}
            </span>
            <div role='group' aria-label='Filter versions by status' className='ml-auto flex items-center gap-0.5'>
              {CHIPS.map(chip => {
                const count = versions.filter(v => v.status === chip.status).length;
                const active = only === chip.status;
                return (
                  <Tip key={chip.status} label={active ? 'Show all versions' : `Show only ${chip.label.toLowerCase()}`}>
                    <button
                      type='button'
                      aria-pressed={active}
                      disabled={!count && !active}
                      onClick={() => chooseStatus(chip.status)}
                      className={cn(
                        'flex h-6 items-center gap-1.5 rounded-md px-2 text-[11px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
                        active
                          ? 'bg-muted text-foreground ring-1 ring-foreground/15'
                          : only
                            ? 'text-muted-foreground/70 hover:bg-muted hover:text-foreground'
                            : 'text-foreground hover:bg-muted',
                      )}
                    >
                      <StatusGlyph status={chip.status} size={10} className='shrink-0' />
                      <span>{chip.label}</span>
                      <span className='text-muted-foreground tabular-nums'>{count}</span>
                    </button>
                  </Tip>
                );
              })}
            </div>
          </div>
          <ol
            ref={chain}
            aria-label='Versions, newest first'
            onWheel={e => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY;
            }}
            className='flex min-w-0 items-start overflow-x-auto px-3 [scrollbar-width:thin]'
            style={{ height: shownHeight - TOOLBAR, paddingTop: CHAIN_PAD, gap }}
          >
            {/* The Next slot: the version still to make, from the newest one's direction. The same card as a version, dashed. */}
            <li className='flex shrink-0 items-start'>
              <button
                type='button'
                disabled={!editable}
                data-direction-trigger
                aria-expanded={directing === latest.studioId}
                onClick={() => onDirecting(directing === latest.studioId ? null : latest.studioId)}
                className={cn(
                  CARD,
                  'border-dashed text-left hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring disabled:hover:border-border',
                  directing === latest.studioId && 'border-foreground/40',
                )}
                style={{ width: Math.max(CARD_MIN, (H * FORMATS[latest.format].width) / FORMATS[latest.format].height) + 2 }}
              >
                <span className={cn(CARD_TITLE, 'border-dashed')} style={{ height: TITLE }}>
                  <span className='text-xs font-medium text-foreground tabular-nums'>v{String(versions.length + 1).padStart(2, '0')}</span>
                  <span className='text-xs text-muted-foreground'>Next</span>
                </span>
                <span className='flex flex-col justify-between gap-1 p-2.5' style={{ height: H }}>
                  <span className={cn('line-clamp-4 text-xs leading-snug', latest.note ? 'text-foreground' : 'text-muted-foreground')}>
                    {latest.note || (editable ? `What should change from ${versionName(latest)}?` : 'No direction yet')}
                  </span>
                  {editable && <span className='text-[11px] text-muted-foreground'>{latest.note ? 'Edit, or copy the prompt' : 'Add direction'}</span>}
                </span>
              </button>
            </li>
            {shown.map(version => {
              const format = FORMATS[version.format];
              const on = version.studioId === current.studioId;
              const held = version.studioId === pinned?.studioId;
              const folded = isFolded(version);
              const label = `${versionName(version)}, ${LABEL[version.status]}`;
              const thumbWidth = (H * format.width) / format.height;
              return (
                <li key={version.studioId} className='flex shrink-0 items-start'>
                  <ContextMenu>
                    <ContextMenuTrigger className='flex'>
                      {folded ? (
                        // A folded version: the same card, narrow, with its name on its side. Its title bar's arrow points
                        // the way it opens; clicking anywhere on it unfolds it.
                        <Tip label={`Unfold ${versionName(version)} (${LABEL[version.status].toLowerCase()})`}>
                          <button
                            type='button'
                            aria-label={`${label}, folded. Unfold`}
                            aria-expanded={false}
                            onClick={() => toggleFold(version)}
                            className={cn(CARD, 'group items-center text-muted-foreground hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring')}
                            style={{ width: FOLDED }}
                          >
                            <span className={cn(CARD_TITLE, 'w-full justify-center px-0')} style={{ height: TITLE }}>
                              <HugeiconsIcon icon={ArrowDown01Icon} size={12} className='-rotate-90' />
                            </span>
                            <span className='flex w-full flex-col items-center gap-1.5 bg-muted/40 pt-2' style={{ height: H }}>
                              <StatusGlyph status={version.status} size={10} className='shrink-0' />
                              <span className='text-[11px] tabular-nums [writing-mode:vertical-rl]'>{versionName(version)}</span>
                            </span>
                          </button>
                        </Tip>
                      ) : (
                        // A version: one card, a title bar over its thumbnail. The one on stage is outlined and carries its
                        // tools; every card keeps the same shape, so nothing appears or disappears around it.
                        <div
                          aria-current={on ? 'true' : undefined}
                          className={cn(
                            CARD,
                            on || held ? 'border-foreground ring-1 ring-foreground' : 'hover:border-foreground/30',
                          )}
                          style={{ width: Math.max(thumbWidth, CARD_MIN) + 2 }}
                        >
                          <div className={CARD_TITLE} style={{ height: TITLE }}>
                            {canFold(version) && (
                              <Tip label={`Fold ${versionName(version)}`}>
                                <button
                                  type='button'
                                  aria-label={`Fold ${versionName(version)}`}
                                  aria-expanded
                                  onClick={() => toggleFold(version)}
                                  className={cn(quiet, '-ml-1 size-5')}
                                >
                                  <HugeiconsIcon icon={ArrowDown01Icon} size={12} />
                                </button>
                              </Tip>
                            )}
                            <StatusGlyph status={version.status} size={10} className='shrink-0' />
                            <span className={cn('text-xs tabular-nums', on ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                              {versionName(version)}
                            </span>
                            {held && <span className='text-[10px] text-muted-foreground'>pinned</span>}
                            {version.note && (
                              // Its direction for the next version: read it on hover, edit it on click.
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <button
                                      type='button'
                                      data-direction-trigger
                                      disabled={!editable}
                                      onClick={() => onDirecting(directing === version.studioId ? null : version.studioId)}
                                      aria-label={`Direction from ${versionName(version)}: ${version.note}`}
                                      className={cn(quiet, 'size-5', directing === version.studioId && 'bg-muted text-foreground')}
                                    >
                                      <HugeiconsIcon icon={Note01Icon} size={12} />
                                    </button>
                                  }
                                />
                                <TooltipContent side='top' className='flex-col items-start gap-0.5'>
                                  <span className='opacity-70'>Direction from {versionName(version)}</span>
                                  <span className='leading-snug'>{version.note}</span>
                                </TooltipContent>
                              </Tooltip>
                            )}
                            {on && <div className='-mr-1 ml-auto'>{tools}</div>}
                          </div>
                          <button
                            type='button'
                            aria-label={label}
                            onClick={() => !on && onPick(version)}
                            className='flex justify-center bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
                            style={{ height: H }}
                          >
                            <Fitted
                              visual={visual}
                              version={version}
                              proto={proto}
                              box={{ width: thumbWidth, height: H }}
                              still
                              className={cn('rounded-none bg-transparent ring-0', version.status === 'rejected' && 'opacity-50 grayscale')}
                            />
                          </button>
                        </div>
                      )}
                    </ContextMenuTrigger>
                    {menuFor(version)}
                  </ContextMenu>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function VisualDetail({
  project,
  visual,
  item,
  proto,
}: {
  project: VisualProject;
  visual: Visual;
  item: Artifact;
  proto: Prototype;
}) {
  const manifest = useManifest();
  const index = data(manifest)!;
  const me = useMe();
  const navigate = useNavigate();
  const persist = useSave(proto);
  // Flags and directions show at once: a change is applied here while it's written to _iterations.json, and dropped
  // once the manifest says the same.
  const [pending, setPending] = useState<Record<string, { status?: Status; note?: string }>>({});
  useEffect(() => {
    setPending(was => {
      const left = Object.entries(was).filter(([id, change]) => {
        const real = visual.versions.find(v => v.studioId === id);
        return real && ((change.status && change.status !== real.status) || (change.note !== undefined && change.note !== (real.note ?? '')));
      });
      return left.length === Object.keys(was).length ? was : Object.fromEntries(left);
    });
  }, [visual]);
  const save = (studioId: string, change: { status?: Status; note?: string }) => {
    setPending(was => {
      const next = { ...was, [studioId]: { ...was[studioId], ...change } };
      // Picking a version puts the visual's previous pick back in the running, as the route does.
      if (change.status === 'selected')
        for (const v of visual.versions)
          if (v.studioId !== studioId && (was[v.studioId]?.status ?? v.status) === 'selected')
            next[v.studioId] = { ...next[v.studioId], status: 'exploring' };
      return next;
    });
    // A change that couldn't be written goes back to what's on disk.
    return persist(studioId, change).then(saved => {
      if (!saved) setPending({});
    });
  };
  const versions = visual.versions.map(v => (pending[v.studioId] ? { ...v, ...pending[v.studioId] } : v));
  const shownVisual = { ...visual, versions, selected: versions.find(v => v.status === 'selected') ?? null };
  const current = versions.find(v => v.path === item.path)!;
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [directing, setDirecting] = useState<string | null>(null);
  const [stage, size] = useSize<HTMLDivElement>();
  const pinned = versions.find(v => v.studioId === pinnedId);
  const editable = import.meta.env.DEV && canChangePrototype(proto, me);
  const open = (version: VisualVersion) => void navigate({ to: versionHref(visual, version) as never });
  // Stepping follows the chain, newest first, so → goes to an older version and ← to a newer one. It skips rejected
  // versions; picking one in the chain still opens it.
  const stops = [...versions].reverse().filter(v => v.status !== 'rejected' || v === current);
  const step = (by: number) => {
    const at = stops.indexOf(current);
    if (stops.length > 1) open(stops[(at + by + stops.length) % stops.length]!);
  };
  const flag = (status: Status) => {
    if (editable && status !== current.status) void save(current.studioId, { status });
  };
  const compare = () => setPinnedId(pinned ? null : current.studioId);
  // The routine is on keys, unless you're typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, [contenteditable]') || event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const flagged = FLAGS.find(f => f.key.toLowerCase() === key);
      if (key === 'arrowright') step(1);
      else if (key === 'arrowleft') step(-1);
      else if (flagged) flag(current.status === flagged.status ? 'exploring' : flagged.status);
      else if (key === 'u') flag('exploring');
      else if (key === 'c' && versions.length > 1) compare();
      else if (key === 'd' && editable) setDirecting(current.studioId);
      else if (key === 'escape') {
        setPinnedId(null);
        setDirecting(null);
      } else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const family = index.families.find(f => f.id === visual.family);
  const format = FORMATS[current.format];
  // DialKit's build lists the views that use it; Tune shows only for a version that has dials.
  const dials = contribution<{ views: string[] }>(manifest, 'dialkit');
  const tunable = Boolean(editable && dials?.views.includes(`src/visuals/${project.id}/${current.path}`));
  const comparing = Boolean(pinned && pinned.studioId !== current.studioId);
  const shown = comparing ? [pinned!, current] : [current];
  // Room for the ← → buttons beside the visual.
  const padX = stops.length > 1 ? 52 : 24;
  const padY = 28;
  const gap = 24;
  const cell = {
    width: (size.width - padX * 2 - gap * (shown.length - 1)) / shown.length,
    height: size.height - padY * 2 - (comparing ? 24 : 0),
  };
  return (
    <main className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <header className='flex shrink-0 items-center gap-3 px-5 pt-3'>
        <div className='min-w-0'>
          {/* Its name, then what kind of visual it is and its size. The sentence on what it says shows on hover and on its
              tile; here the visual itself is on screen. */}
          <h1 className='truncate text-base font-semibold tracking-tight text-foreground' title={visual.title}>
            {visual.name}
          </h1>
          <p className='truncate text-xs text-muted-foreground tabular-nums'>
            {[family?.label, `${format.width}×${format.height}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className='ml-auto flex shrink-0 items-center gap-1'>
          {tunable && (
            <Tip label={`Tune ${versionName(current)} with DialKit`}>
              <button
                type='button'
                aria-label={`Tune ${versionName(current)} with DialKit`}
                onClick={() => void navigate({ to: versionHref(visual, current) as never, search: { mode: 'viewer' } as never })}
                className={cn(quiet, 'size-7')}
              >
                <HugeiconsIcon icon={SlidersHorizontalIcon} size={16} />
              </button>
            </Tip>
          )}
        </div>
      </header>
      <div ref={stage} className='relative flex min-h-[280px] flex-1 items-center justify-center' style={{ gap }}>
        {pinned && !comparing && (
          <p className='absolute top-1 left-1/2 -translate-x-1/2 text-xs text-muted-foreground'>
            {versionName(pinned)} is pinned. Pick another version to compare.
          </p>
        )}
        {cell.width > 0 &&
          cell.height > 0 &&
          shown.map(version => (
            <figure key={version.studioId} className='flex flex-col items-center gap-2'>
              {comparing && (
                <figcaption className='text-xs text-muted-foreground tabular-nums'>
                  <span className='font-medium text-foreground'>{versionName(version)}</span>
                  {version === pinned ? ' · pinned' : ''}
                </figcaption>
              )}
              <Fitted visual={visual} version={version} proto={proto} box={cell} still={false} />
            </figure>
          ))}
        {stops.length > 1 && !comparing && (
          <>
            <button
              type='button'
              aria-label='Newer version'
              onClick={() => step(-1)}
              className='absolute top-1/2 left-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            </button>
            <button
              type='button'
              aria-label='Older version'
              onClick={() => step(1)}
              className='absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
            >
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
            </button>
          </>
        )}
      </div>
      <Versions
        project={project}
        visual={shownVisual}
        proto={proto}
        current={current}
        pinned={pinned}
        editable={editable}
        onCompare={compare}
        onCompareWith={version => setPinnedId(version.studioId)}
        onSetStatus={(version, status) => {
          if (editable && status !== version.status) void save(version.studioId, { status });
        }}
        directing={directing}
        onDirecting={setDirecting}
        onFlag={flag}
        onNote={(version, note) => save(version.studioId, { note })}
        onPick={open}
      />
    </main>
  );
}
