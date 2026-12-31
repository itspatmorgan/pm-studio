// The panel on the right of a stage: what can be set by hand in the work on it. A page fills it with groups
// of sliders and choices in its own words. Sharing it is what makes adjusting one kind of work feel like adjusting another.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  CopyPlusIcon,
  FileDownIcon,
  Redo03Icon,
  Rotate01Icon,
  SlidersHorizontalIcon,
  Undo03Icon,
} from '@hugeicons/core-free-icons';
import { Button } from '@/platform/systems/studio/components/button';
import { cn } from '#studio/runtime';
import { StagePanel, StagePanelButton, StagePanelRoom, StageTip, useStagePanel } from './Stage';

const PANEL = { side: 'right' as const, initial: 288, min: 220, max: 480, share: 0.8 };
/** On a page narrower than this, the panel opens over the work rather than beside it. */
const BESIDE = 860;

/** The panel's place on a page `width` wide. Whether it's open and how wide it is are remembered for every stage that has one.
 * `idle`, with nothing to set, it starts closed and opens for the moment. */
export function useAdjustments(width: number, idle = false) {
  const panel = useStagePanel('studio:adjustments', PANEL);
  const [peeking, setPeeking] = useState(false);
  const beside = width >= BESIDE;
  return { over: !beside, panel: beside && !idle ? panel : { ...panel, open: peeking, setOpen: setPeeking } };
}
type Place = ReturnType<typeof useAdjustments>;

/** The panel and the button that opens it. Put it beside the stage, in a positioned row. */
export function Adjustments({
  place: { panel, over },
  editable = true,
  empty,
  saving,
  onBegin,
  children,
}: {
  place: Place;
  editable?: boolean;
  /** What it says in place of `children` when there's nothing to set. */
  empty?: string | false;
  /** What to do with what's been set, which is only being tried until then. */
  saving?: Saving | false;
  /** A change is about to start: a drag, a press or a key. */
  onBegin: () => void;
  children?: ReactNode;
}) {
  return (
    <>
      <StagePanel
        panel={panel}
        label='Adjustments'
        over={over}
        toolbar={saving && <Reset {...saving} />}
        pinned={saving && <Save {...saving} />}
      >
        {empty ? (
          <p className='px-3 pt-1 text-xs text-pretty text-muted-foreground'>{empty}</p>
        ) : (
          <fieldset
            disabled={!editable}
            className={cn('flex flex-col gap-5 px-3 pt-1 pb-4', !editable && 'pointer-events-none')}
            onPointerDownCapture={onBegin}
            onKeyDownCapture={event =>
              !event.repeat && event.key !== 'Tab' && !event.metaKey && !event.ctrlKey && onBegin()
            }
          >
            {children}
          </fieldset>
        )}
      </StagePanel>
      <StagePanelButton panel={panel} label='Adjustments' icon={SlidersHorizontalIcon} />
    </>
  );
}

type Saving = {
  /** The version that's being set, or nothing for work that has none yet. */
  version?: string;
  /** What the next version is called, when it can be saved as one. */
  next?: string;
  /** Whether it's set differently from how it's saved. */
  changed: boolean;
  /** While it's being saved. */
  busy?: boolean;
  onReset: () => void;
  onSave: () => void;
  onSaveAsNew: () => void;
};

const Reset = ({ version, changed, busy, onReset }: Saving) => (
  <StageTip label={version ? `Reset to ${version} as it’s saved` : 'Reset to how it’s saved'}>
    <Button
      variant='ghost'
      size='icon-sm'
      aria-label='Reset'
      className='ml-auto'
      disabled={!changed || busy}
      onClick={onReset}
    >
      <HugeiconsIcon icon={Rotate01Icon} className='-scale-x-100' />
    </Button>
  </StageTip>
);

const Save = ({ version, next, changed, busy, onSave, onSaveAsNew }: Saving) => (
  <div className='flex shrink-0 flex-wrap gap-2 px-3 pt-1 pb-3'>
    <StageTip side='bottom' label={version ? `Save your changes in ${version}` : 'Save your changes'}>
      <Button size='sm' className='h-9 flex-1 basis-28' disabled={!changed || busy} onClick={onSave}>
        <HugeiconsIcon icon={FileDownIcon} />
        Save
      </Button>
    </StageTip>
    {next && (
      <StageTip side='bottom' label={`Put your changes in ${next}, and leave ${version} as it’s saved`}>
        <Button
          variant='secondary'
          size='sm'
          className='h-9 flex-1 basis-28'
          disabled={!changed || busy}
          onClick={onSaveAsNew}
        >
          <HugeiconsIcon icon={CopyPlusIcon} />
          Save as {next}
        </Button>
      </StageTip>
    )}
  </div>
);

/** Marks a version with changes that aren't saved, in a list of them. */
export function Unsaved() {
  const label = 'Has changes you haven’t saved';
  return (
    <StageTip label={label}>
      <span role='img' aria-label={label} className='grid size-4 shrink-0 place-items-center'>
        <span className='size-1.5 rounded-full bg-foreground' />
      </span>
    </StageTip>
  );
}

/** Keeps the header's own actions clear of the panel's button. Last in the header's actions. */
export const AdjustmentsRoom = ({ place: { panel, over } }: { place: Place }) => (
  <StagePanelRoom needed={over || !panel.open} />
);

export function AdjustmentGroup({
  label,
  icon,
  unit,
  note,
  children,
}: {
  label: string;
  icon?: IconSvgElement;
  /** What its numbers are in, when it's one thing: "seconds". */
  unit?: string;
  /** Said under them. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={label}>
      <h2 className='mb-1.5 flex h-6 items-center gap-2 text-xs font-medium text-foreground'>
        {icon && <HugeiconsIcon icon={icon} size={14} className='text-muted-foreground' />}
        {label}
        <span className='ml-auto font-normal text-muted-foreground'>{unit}</span>
      </h2>
      {/* One block of rows with a hairline between them, as DialKit draws a view's. */}
      <div className='flex flex-col gap-px overflow-hidden rounded-lg bg-border'>{children}</div>
      {note && <p className='mt-1.5 text-xs text-pretty text-muted-foreground'>{note}</p>}
    </section>
  );
}

const ROW = 'relative flex min-h-9 items-center overflow-hidden bg-muted text-xs text-foreground';

/** A number, set by dragging anywhere on its row, with the arrow keys, or by typing it. */
export function AdjustmentSlider({
  label,
  about,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  /** What turning it does, on hover. */
  about?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** After the number, such as "%". */
  unit?: string;
  onChange: (value: number) => void;
}) {
  const places = (String(step).split('.')[1] ?? '').length;
  const shown = `${value.toFixed(places)}${unit ?? ''}`;
  // What's being typed, until it's entered.
  const [typed, setTyped] = useState<string>();
  const enter = () => {
    const number = Number.parseFloat(typed ?? '');
    setTyped(undefined);
    if (Number.isNaN(number)) return;
    const stepped = min + Math.round((number - min) / step) * step;
    onChange(Number(Math.min(max, Math.max(min, stepped)).toFixed(places)));
  };
  return (
    <div title={about} className={cn(ROW, 'group focus-within:ring-2 focus-within:ring-ring focus-within:ring-inset')}>
      <span
        aria-hidden
        className='absolute inset-y-0 left-0 border-r border-transparent bg-foreground/10 transition-colors group-focus-within:border-foreground/60 group-hover:border-foreground/60'
        style={{ width: `${((value - min) / (max - min)) * 100}%` }}
      />
      <span aria-hidden className='pointer-events-none relative truncate pl-2.5'>
        {label}
      </span>
      <input
        type='range'
        aria-label={label}
        aria-valuetext={shown}
        {...{ min, max, step, value }}
        onChange={event => onChange(Number(event.target.value))}
        // The thumb is a hair wide, so the value is where the pointer is.
        className='absolute inset-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none'
      />
      <input
        type='text'
        inputMode='decimal'
        aria-label={`${label}, typed`}
        value={typed ?? shown}
        onFocus={event => event.target.select()}
        onChange={event => setTyped(event.target.value)}
        onBlur={enter}
        onKeyDown={event => {
          if (event.key === 'Enter') event.currentTarget.blur();
          else if (event.key === 'Escape') setTyped(undefined);
          else return;
          event.stopPropagation();
        }}
        className='relative ml-auto w-14 cursor-text bg-transparent pr-2.5 text-right tabular-nums outline-none'
      />
    </div>
  );
}

/** One of a few, named: a paper, a style. */
export function AdjustmentChoice({
  label,
  about,
  value,
  options,
  onChange,
}: {
  label: string;
  about?: string;
  value: string;
  /** Each one's value and its name. */
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role='group'
      aria-label={label}
      title={about}
      className={cn(ROW, 'flex-wrap justify-between gap-x-2 py-1 pr-1')}
    >
      <span className='pl-2.5'>{label}</span>
      <span className='flex flex-wrap gap-0.5'>
        {Object.entries(options).map(([key, name]) => (
          <button
            key={key}
            type='button'
            aria-pressed={key === value}
            onClick={() => onChange(key)}
            className={cn(
              'h-7 rounded-md px-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
              key === value
                ? 'bg-background font-medium shadow-sm ring-1 ring-foreground/10'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {name}
          </button>
        ))}
      </span>
    </div>
  );
}

/** Undo and redo for what's set, in the header and on the keys every editor uses. */
export function UndoRedo({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  const does = useRef({ onUndo, onRedo });
  does.current = { onUndo, onRedo };
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== 'z') return;
      if ((event.target as HTMLElement).closest(TYPING)) return;
      event.preventDefault();
      if (event.shiftKey) does.current.onRedo();
      else does.current.onUndo();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, []);
  return (
    <>
      <StageTip label='Undo' keys='⌘Z'>
        <Button variant='ghost' size='icon-sm' aria-label='Undo' disabled={!canUndo} onClick={onUndo}>
          <HugeiconsIcon icon={Undo03Icon} />
        </Button>
      </StageTip>
      <StageTip label='Redo' keys='⇧⌘Z'>
        <Button variant='ghost' size='icon-sm' aria-label='Redo' disabled={!canRedo} onClick={onRedo}>
          <HugeiconsIcon icon={Redo03Icon} />
        </Button>
      </StageTip>
    </>
  );
}
// Where a key is for what's being typed or chosen. A slider isn't typed in.
const TYPING = 'input:not([type=range]), textarea, [contenteditable], [role=dialog], [role=menu]';
