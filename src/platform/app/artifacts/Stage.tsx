// What a page that shows one piece of work at a time is built from, such as a visual's or a film's: a header beside the
// studio's floating bar, the work on a stage, and a panel along the bottom that folds to one line. Sharing them is what
// keeps those pages in line with each other.
import { useState, type ReactElement, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { Kbd, Tooltip, TooltipContent, TooltipTrigger } from '#studio/components';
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

/** Its toolbar's height, which is left out of the height its content is given. */
export const STAGE_TOOLBAR = 30;

type Sizes = {
  /** In pixels: where it opens, its smallest and its largest. */
  initial: number;
  min: number;
  max: number;
  /** The most of the window it takes, from 0 to 1. */
  share: number;
};

/** Whether a bottom panel is open and how tall it is, both remembered in this browser under `key`. */
export function useStagePanel(key: string, { initial, min, max, share }: Sizes) {
  const [open, setOpen] = useRemembered(key, true);
  const [height, setHeight, rememberHeight] = useRememberedSize(`${key}-height`, initial);
  const most = () => Math.max(min, Math.min(max, Math.round(window.innerHeight * share)));
  const resize = (next: number) => {
    const clamped = Math.min(most(), Math.max(min, Math.round(next)));
    setHeight(clamped);
    return clamped;
  };
  const shownHeight = Math.max(min, Math.min(height, typeof window === 'undefined' ? height : most()));
  return { open, setOpen, height: shownHeight, resize, rememberHeight, initial, min, max };
}

/** The panel along the bottom. Open, a toolbar over its content; folded, one line that still does the job. Drag its top
 * edge (or focus it and use the arrow keys) to give it more room, and double-click it to go back to where it opens. */
export function StagePanel({
  panel,
  label,
  toolbar,
  folded,
  children,
}: {
  panel: ReturnType<typeof useStagePanel>;
  /** What's in it, as a name: "Versions". */
  label: string;
  /** What its toolbar holds after the button that folds it. */
  toolbar: ReactNode;
  /** What its line holds when it's folded, after the button that opens it. */
  folded: ReactNode;
  children: ReactNode;
}) {
  const { open, setOpen, height, resize, rememberHeight, initial, min, max } = panel;
  const [dragging, setDragging] = useState(false);
  const named = label.toLowerCase();
  return (
    // Both states stay mounted: the panel's height eases between them while each fades, so opening and closing it
    // doesn't jump. The hidden one is inert.
    <section
      aria-label={label}
      className={cn(
        'relative shrink-0 border-t border-border',
        !dragging && 'transition-[height] duration-150 ease-out motion-reduce:transition-none',
      )}
      style={{ height: (open ? height : 32) + 1 }}
    >
      {/* The resize handle, the same as the sidebar's (SectionNav): a thin strip over the top border that lights the border
          on hover, focus and while dragging; the resize cursor holds everywhere while dragging; double-click resets; arrows
          step (Shift for more), Home and End go to the limits, Enter resets. */}
      {open && (
        <div
          role='separator'
          aria-orientation='horizontal'
          aria-label={`Resize ${named}`}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={height}
          title='Drag to resize. Double-click to reset.'
          tabIndex={0}
          onPointerDown={event => {
            if (event.button !== 0) return;
            event.preventDefault();
            const start = { y: event.clientY, height };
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
          onDoubleClick={() => rememberHeight(resize(initial))}
          onKeyDown={event => {
            const step = event.shiftKey ? 24 : 8;
            const next = {
              ArrowUp: height + step,
              ArrowDown: height - step,
              Home: min,
              End: max,
              Enter: initial,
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
      <div className='absolute inset-0 overflow-hidden'>
        <div
          inert={open}
          className={cn(
            'absolute inset-x-0 top-0 transition-opacity duration-150 motion-reduce:transition-none',
            open ? 'opacity-0' : 'opacity-100 delay-75',
          )}
        >
          <div className='flex h-8 items-center gap-2 px-2'>
            <StageTip label={`Show ${named}`}>
              <button
                type='button'
                aria-expanded={false}
                aria-label={`Show ${named}`}
                onClick={() => setOpen(true)}
                className={cn(stageControl, 'size-6')}
              >
                <HugeiconsIcon icon={ArrowDown01Icon} size={14} className='rotate-180' />
              </button>
            </StageTip>
            {folded}
          </div>
        </div>
        <div
          inert={!open}
          className={cn(
            'absolute inset-x-0 top-0 transition-opacity duration-150 motion-reduce:transition-none',
            open ? 'opacity-100 delay-75' : 'opacity-0',
          )}
        >
          <div className='flex items-center gap-2 px-2' style={{ height: STAGE_TOOLBAR }}>
            <StageTip label={`Hide ${named}`}>
              <button
                type='button'
                aria-expanded
                aria-label={`Hide ${named}`}
                onClick={() => setOpen(false)}
                className={cn(stageControl, 'size-6')}
              >
                <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
              </button>
            </StageTip>
            <span className='text-xs font-medium text-foreground'>{label}</span>
            {toolbar}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
