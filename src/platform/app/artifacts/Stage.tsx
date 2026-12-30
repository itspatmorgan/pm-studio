// What a page that shows one piece of work at a time is built from, such as a visual's or a video's: a header beside the
// studio's floating bar, the work on a stage, and panels along the bottom or the right side that fold. Sharing
// them is what keeps those pages, and the panels on one page, in line with each other.
import { useState, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';
import { Button, Kbd, Tooltip, TooltipContent, TooltipTrigger } from '#studio/components';
import { cn } from '#studio/runtime';

/** A small control in a panel's toolbar. Give it a size, such as `size-6`. */
export const stageControl =
  'grid shrink-0 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none';

/** A choice among a few, such as a format: pressed or not. */
export const stageChoice = (on: boolean) =>
  cn(
    'h-6 rounded-md px-2 text-[11px] leading-[16px] tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
    on
      ? 'bg-muted font-medium text-foreground ring-1 ring-foreground/20'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  );

/** The button under the work that says something about it, which opens a sheet to write in. */
export const stagePill =
  'flex h-7 max-w-[min(100%,32rem,calc(100vw-4rem))] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs shadow-sm outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring';

/** The sheet that button opens, above it. Its text field and its row of buttons fill it. */
export const stageSheet =
  'absolute bottom-full z-20 mb-3 w-[min(400px,calc(100vw-32px))] overflow-hidden rounded-xl surface-overlay animate-in fade-in-0 zoom-in-95 duration-150 ease-out motion-reduce:animate-none';
export const stageSheetField =
  'max-h-[240px] min-h-[96px] resize-none rounded-none border-0 bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent';

/** A control's tooltip: what it does, and its key when it has one. */
export function StageTip({ label, keys, children }: { label: string; keys?: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side='top'>
        {label}
        {keys && <Kbd>{keys}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

/** A choice remembered in this browser, such as whether a panel is open. */
export function useRemembered(key: string, initial: boolean) {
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

// A size remembered in this browser, such as a panel's height.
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

/** The page's header: its title over one quiet line about it, then `beside`, and its actions at the far edge. */
export function StageHeader({
  title,
  about,
  beside,
  children,
}: {
  title: string;
  about?: ReactNode;
  beside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    // Beside the studio's floating bar rather than below it (--studio-bar-inset, the bar's right edge; App.tsx,
    // ImmersiveBar.tsx), as a canvas's menu is. The page itself takes data-full-bleed.
    <header className='flex shrink-0 items-center gap-3 pt-3 pr-5 pl-[max(1.25rem,calc(var(--studio-bar-inset,0px)+0.75rem))]'>
      <div className='min-w-0'>
        <h1 className='truncate text-base font-semibold tracking-tight text-foreground'>{title}</h1>
        <div className='flex min-w-0 text-xs text-muted-foreground tabular-nums'>{about}</div>
      </div>
      {beside}
      <div className='ml-auto flex shrink-0 items-center gap-1'>{children}</div>
    </header>
  );
}

/** The bottom panel's toolbar height, which is left out of the height its content is given. */
export const STAGE_TOOLBAR = 30;
// What a panel folds to.
const FOLDED = 32;

type Sizes = {
  /** Which edge of the page it's on. */
  side?: 'bottom' | 'right';
  /** How tall it is, or how wide on the right side, in pixels: where it opens, its smallest and its largest. */
  initial: number;
  min: number;
  max: number;
  /** The most of the window it takes, from 0 to 1. */
  share: number;
};

/** Whether a panel is open and how much room it has, both remembered in this browser under `key`. */
export function useStagePanel(key: string, { side = 'bottom', initial, min, max, share }: Sizes) {
  const [open, setOpen] = useRemembered(key, true);
  const [size, setSize, rememberSize] = useRememberedSize(`${key}-${side === 'bottom' ? 'height' : 'width'}`, initial);
  const most = () => Math.max(min, Math.min(max, Math.round((side === 'bottom' ? innerHeight : innerWidth) * share)));
  const clamp = (next: number) => Math.min(most(), Math.max(min, Math.round(next)));
  const resize = (next: number) => {
    const clamped = clamp(next);
    setSize(clamped);
    return clamped;
  };
  return { side, open, setOpen, size: clamp(size), resize, rememberSize, initial, min, max };
}

/** A panel along the bottom or the right side. Both ease, fold and resize the same way: drag the inner edge (or focus it and
 * use the arrow keys) to give it more room, and double-click it to go back to where it opens. The bottom one folds to a
 * line that still does the job. The right one has nothing to say folded, so it folds away, and StagePanelButton opens it. */
export function StagePanel({
  panel,
  label,
  toolbar,
  folded,
  over,
  children,
}: {
  panel: ReturnType<typeof useStagePanel>;
  /** What's in it, as a name: "Versions". */
  label: string;
  /** What its toolbar holds, after the button that folds it when it's on the bottom. */
  toolbar?: ReactNode;
  /** What the bottom panel's line holds when it's folded, after the button that opens it. */
  folded?: ReactNode;
  /** On the right side, it opens over the page rather than beside it, for where there's no room. */
  over?: boolean;
  children: ReactNode;
}) {
  const { side, open, setOpen, size, resize, rememberSize, initial, min, max } = panel;
  const [dragging, setDragging] = useState(false);
  const right = side === 'right';
  const named = label.toLowerCase();
  const toggle = (
    <StageTip label={`${open ? 'Hide' : 'Show'} ${named}`}>
      <button
        type='button'
        aria-expanded={open}
        aria-label={`${open ? 'Hide' : 'Show'} ${named}`}
        onClick={() => setOpen(!open)}
        className={cn(stageControl, 'size-6')}
      >
        <HugeiconsIcon icon={open ? ArrowDown01Icon : ArrowUp01Icon} size={14} />
      </button>
    </StageTip>
  );
  const layer = (on: boolean) =>
    cn(
      'absolute transition-opacity duration-150 motion-reduce:transition-none',
      right ? 'inset-y-0 left-0 flex flex-col border-l border-border' : 'inset-x-0 top-0',
      on ? 'opacity-100 delay-75' : 'opacity-0',
    );
  return (
    // Both states stay mounted: the panel's size eases between them while each fades, so opening and closing it doesn't
    // jump. The hidden one is inert, and what's in the open one keeps its width, so it doesn't reflow as it's uncovered.
    <section
      aria-label={label}
      className={cn(
        'shrink-0',
        !right && 'border-t border-border',
        over ? 'absolute inset-y-0 right-0 z-30 bg-background' : 'relative',
        over && open && 'shadow-lg',
        !dragging && 'duration-150 ease-out motion-reduce:transition-none',
        !dragging && (right ? 'transition-[width]' : 'transition-[height]'),
      )}
      style={right ? { width: open ? size + 1 : 0 } : { height: (open ? size : FOLDED) + 1 }}
    >
      {open && (
        <Resize
          {...{ side, named, size, resize, rememberSize, initial, min, max, dragging }}
          onDragging={setDragging}
        />
      )}
      <div className='absolute inset-0 overflow-hidden'>
        {!right && (
          <div inert={open} className={layer(!open)}>
            <div className='flex h-8 items-center gap-2 px-2'>
              {!open && toggle}
              {folded}
            </div>
          </div>
        )}
        <div inert={!open} className={layer(open)} style={right ? { width: size + 1 } : undefined}>
          <div
            // On the right side it sits level with the page's header, and leaves room for StagePanelButton.
            className={cn('flex shrink-0 items-center gap-2', right ? 'h-[52px] pt-3 pr-11 pl-3' : 'px-2')}
            style={right ? undefined : { height: STAGE_TOOLBAR }}
          >
            {!right && open && toggle}
            <span className='text-xs font-medium text-foreground'>{label}</span>
            {toolbar}
          </div>
          {right ? <div className='min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]'>{children}</div> : children}
        </div>
      </div>
    </section>
  );
}

/** Opens and closes the panel on the right side, from the page's top right corner. It's the same button in the same place
 * either way. Put it beside the panel, and StagePanelRoom last in the header's actions. */
export function StagePanelButton({
  panel: { open, setOpen },
  label,
  icon,
}: {
  panel: ReturnType<typeof useStagePanel>;
  /** The panel's own name. */
  label: string;
  icon: IconSvgElement;
}) {
  const says = `${open ? 'Hide' : 'Show'} ${label.toLowerCase()}`;
  return (
    <div className='absolute top-[18px] right-3 z-40 flex'>
      <StageTip label={says}>
        <Button variant='ghost' size='icon-sm' aria-label={says} aria-expanded={open} onClick={() => setOpen(!open)}>
          <HugeiconsIcon icon={icon} />
        </Button>
      </StageTip>
    </div>
  );
}

/** Keeps the header's own actions clear of StagePanelButton while the panel isn't beside them. */
export const StagePanelRoom = ({ needed }: { needed: boolean }) => (
  <span
    aria-hidden
    className={cn('transition-[width] duration-150 ease-out motion-reduce:transition-none', needed ? 'w-5' : 'w-0')}
  />
);

/** The resize handle, the same as the sidebar's (SectionNav): a thin strip over the inner border that lights the border on
 * hover, focus and while dragging; the resize cursor holds everywhere while dragging; double-click resets; arrows step
 * (Shift for more), Home and End go to the limits, Enter resets. */
function Resize({
  side,
  named,
  size,
  resize,
  rememberSize,
  initial,
  min,
  max,
  dragging,
  onDragging,
}: Omit<ReturnType<typeof useStagePanel>, 'open' | 'setOpen'> & {
  named: string;
  dragging: boolean;
  onDragging(dragging: boolean): void;
}) {
  const right = side === 'right';
  const [grow, shrink] = right ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
  const hold = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    // Captured, so a drag over the work on stage, which can be a page of its own, still arrives here.
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const at = (e: { clientX: number; clientY: number }) => (right ? e.clientX : e.clientY);
    const from = at(event);
    let now = size;
    onDragging(true);
    document.body.style.cursor = right ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    const move = (e: globalThis.PointerEvent) => {
      now = resize(size + from - at(e));
    };
    const end = () => {
      rememberSize(now);
      onDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('lostpointercapture', end);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', end);
  };
  const step = (event: KeyboardEvent) => {
    const by = event.shiftKey ? 24 : 8;
    const next = { [grow!]: size + by, [shrink!]: size - by, Home: min, End: max, Enter: initial }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    rememberSize(resize(next));
  };
  return (
    <div
      role='separator'
      aria-orientation={right ? 'vertical' : 'horizontal'}
      aria-label={`Resize ${named}`}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={size}
      title='Drag to resize. Double-click to reset.'
      tabIndex={0}
      onPointerDown={hold}
      onDoubleClick={() => rememberSize(resize(initial))}
      onKeyDown={step}
      className={cn(
        'absolute z-10 touch-none after:absolute after:transition-colors',
        right
          ? 'inset-y-0 left-0 w-1.5 -translate-x-1/2 cursor-col-resize after:inset-y-0 after:left-1/2 after:w-px'
          : 'inset-x-0 top-0 h-1.5 -translate-y-1/2 cursor-row-resize after:inset-x-0 after:top-1/2 after:h-px',
        'hover:after:bg-ring focus-visible:outline-none focus-visible:after:bg-ring',
        dragging && 'after:bg-ring',
      )}
    />
  );
}
