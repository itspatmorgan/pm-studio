// The panel along the bottom of a visual's page, a filmstrip as in a photo editor: every version is a card in one row, newest
// first, with a title bar over its thumbnail, and any but the one on the stage folds to a strip, so a long history stays small.
// The title bar says whether it's current or live, and a marker on it shows the feedback the version was made from. The one on
// the stage is outlined and carries Compare. Right-click any for what can be done with it. The panel drags taller and the
// thumbnails grow with it, and it folds to a line that still steps through them.
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode, type WheelEvent } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowShrink01Icon,
  CloudIcon,
  Globe02Icon,
  LayoutTwoColumnIcon,
  Note01Icon,
} from '@hugeicons/core-free-icons';
import type { Prototype } from '#studio/data';
import { cn } from '#studio/runtime';
import { STAGE_TOOLBAR, StagePanel, StageTip, stageChoice, stageControl, useStagePanel } from '#studio/ui';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { Fitted } from './Fitted.tsx';
import { versionName } from './shared.tsx';
import type { Visual, VisualPrototype, VisualVersion } from './visuals.ts';

/** One thing to do with a version. With `choices` it asks which first, in a menu beside it. */
export interface VersionAction {
  label: string;
  icon: IconSvgElement;
  onSelect: () => void;
  choices?: { label: string; onSelect: () => void }[];
}

const PANEL = { initial: 200, min: 160, max: 360, share: 0.45 };
// In pixels: the room above and below the cards, and a card's title bar.
const PAD = 8;
const TITLE = 24;
/** Every card's least width, so its title bar fits when the panel is small. */
const CARD_MIN = 156;
/** A folded version's width. */
const FOLDED = 28;
// Every card has the same frame and title bar, folded or not, so the row reads as equal parts.
const CARD =
  'flex shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card outline-none transition-colors';
const CARD_TITLE = 'flex shrink-0 items-center gap-1.5 border-b border-border px-2 text-xs';
/** How long the pointer rests on a version in the folded line before its preview shows. */
const PEEK_DELAY = 700;
const PEEK = 176;

// A wheel that only turns one way still moves along the row.
const sideways = (event: WheelEvent<HTMLElement>) => {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.currentTarget.scrollLeft += event.deltaY;
};

// Which versions of a visual are folded, remembered in this browser.
function useFolded(visual: Visual) {
  const key = `visuals:folded:${visual.id}`;
  const [folded, setFolded] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '[]') as string[];
    } catch {
      return [];
    }
  });
  const change = (next: string[]) => {
    setFolded(next);
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {}
  };
  return [folded, change] as const;
}

export function VersionsPanel({
  prototype,
  visual,
  proto,
  showing,
  compared,
  trying,
  onShow,
  onCompare,
  actionsFor,
}: {
  prototype: VisualPrototype;
  visual: Visual;
  proto: Prototype;
  /** The one on the stage. */
  showing: VisualVersion;
  /** The one beside it, while two are compared. */
  compared?: VisualVersion;
  /** The IDs of those with adjustments that aren't saved. */
  trying: string[];
  onShow: (version: VisualVersion) => void;
  /** Compares the one on the stage with this one, or stops comparing. */
  onCompare: (version?: VisualVersion) => void;
  /** In groups, the ones for looking at it first. Fold joins those. */
  actionsFor: (version: VisualVersion) => (VersionAction | false | null | undefined)[][];
}) {
  const panel = useStagePanel('visuals:versions', PANEL);
  const { open } = panel;
  const versions = [...visual.versions].reverse();
  // The cards are sized from the thumbnails' height, so they scale with the panel.
  const height = Math.max(40, panel.size - STAGE_TOOLBAR - PAD * 2 - TITLE - 2);
  // What Compare starts with: the version before the one on the stage, which is what it was changed from.
  const at = versions.indexOf(showing);
  const beside = versions[at + 1] ?? versions[at - 1];
  // The gap between cards scales with them.
  const gap = Math.round(Math.min(14, Math.max(8, height * 0.08)));
  // The one on the stage is always open, and so is the one beside it. Each folds again once you move on.
  const [folded, setFolded] = useFolded(visual);
  const canFold = (version: VisualVersion) => version !== showing && version !== compared;
  const isFolded = (version: VisualVersion) => canFold(version) && folded.includes(version.studioId);
  const toggleFold = ({ studioId }: VisualVersion) =>
    setFolded(folded.includes(studioId) ? folded.filter(id => id !== studioId) : [...folded, studioId]);
  const older = versions.slice(versions.indexOf(showing) + 1);
  const anyFolded = versions.some(isFolded);
  const row = useRef<HTMLOListElement>(null);
  // Keeps the one on the stage in view, by scrolling the row sideways only: scrollIntoView would also scroll the panel.
  useLayoutEffect(() => {
    const list = row.current;
    const card = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!open || !list || !card) return;
    const left = card.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    const right = left + card.offsetWidth;
    if (left < list.scrollLeft + 12) list.scrollLeft = left - 12;
    else if (right > list.scrollLeft + list.clientWidth - 12) list.scrollLeft = right - list.clientWidth + 12;
  }, [showing.studioId, open]);

  const isCurrent = (version: VisualVersion) => version.studioId === visual.current.studioId;
  const compareLabel = compared
    ? `Stop comparing with ${versionName(compared)}`
    : beside && `Compare with ${versionName(beside)}`;
  const compare = compareLabel && (
    <StageTip label={compareLabel} keys={compared && 'Esc'}>
      <button
        type='button'
        aria-pressed={Boolean(compared)}
        aria-label={compareLabel}
        onClick={() => onCompare(compared ? undefined : beside)}
        className={cn(stageControl, 'size-5', compared && 'bg-muted text-foreground')}
      >
        <HugeiconsIcon icon={LayoutTwoColumnIcon} size={13} strokeWidth={compared ? 2 : 1.5} />
      </button>
    </StageTip>
  );
  const menuOn = (version: VisualVersion, trigger: ReactNode) => {
    const [looking = [], ...rest] = actionsFor(version);
    return (
      <ContextMenu>
        <ContextMenuTrigger className='flex'>{trigger}</ContextMenuTrigger>
        <VersionMenu
          name={versionName(version)}
          groups={[
            [
              ...looking,
              open &&
                canFold(version) && {
                  label: isFolded(version) ? 'Unfold' : 'Fold',
                  icon: isFolded(version) ? ArrowExpand01Icon : ArrowShrink01Icon,
                  onSelect: () => toggleFold(version),
                },
            ],
            ...rest,
          ]}
        />
      </ContextMenu>
    );
  };

  return (
    <StagePanel
      panel={panel}
      label='Versions'
      toolbar={
        <>
          <span className='text-xs text-muted-foreground tabular-nums'>{versions.length}</span>
          {(anyFolded || older.length > 0) && (
            <button
              type='button'
              onClick={() => setFolded(anyFolded ? [] : older.map(({ studioId }) => studioId))}
              className={cn(stageControl, 'ml-auto flex h-6 items-center gap-1.5 px-2 text-[11px]')}
            >
              <HugeiconsIcon icon={anyFolded ? ArrowExpand01Icon : ArrowShrink01Icon} size={12} />
              {anyFolded ? 'Unfold all' : 'Fold older'}
            </button>
          )}
        </>
      }
      // Folded, the version on the stage keeps a fixed slot, so nothing after it moves, then a chip for each.
      folded={
        <>
          <span className='flex w-[84px] shrink-0 items-center gap-1.5 text-xs'>
            <span className='font-semibold text-foreground tabular-nums'>{versionName(showing)}</span>
            {isCurrent(showing) && <span className='text-muted-foreground'>Current</span>}
          </span>
          {compare}
          <span aria-hidden className='mx-1 h-4 w-px shrink-0 bg-border' />
          <ol
            aria-label='Versions, newest first'
            onWheel={sideways}
            className='-my-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]'
          >
            {/* Previews wait for a pause and don't chain from one to the next, so clicking back and forth stays quick. */}
            <TooltipProvider delay={PEEK_DELAY} timeout={0}>
              {versions.map(version => (
                <li key={version.studioId} className='flex shrink-0'>
                  {menuOn(
                    version,
                    <Tooltip>
                      <TooltipTrigger
                        closeOnClick
                        render={
                          <button
                            type='button'
                            aria-current={version === showing ? 'true' : undefined}
                            onClick={() => onShow(version)}
                            className={cn(stageChoice(version === showing), 'flex items-center gap-1')}
                          >
                            {versionName(version)}
                            {version.live && <HugeiconsIcon icon={Globe02Icon} size={11} className='shrink-0' />}
                          </button>
                        }
                      />
                      <TooltipContent side='top' className='w-[192px] max-w-none flex-col items-stretch gap-1.5 p-2'>
                        {!open && <Peek visual={visual} version={version} proto={proto} />}
                        <span className='flex items-center gap-1.5'>
                          <span className='font-medium tabular-nums'>{versionName(version)}</span>
                          {isCurrent(version) && <span className='opacity-70'>Current</span>}
                        </span>
                        {version.note && <span className='leading-snug opacity-80'>{version.note}</span>}
                      </TooltipContent>
                    </Tooltip>,
                  )}
                </li>
              ))}
            </TooltipProvider>
          </ol>
        </>
      }
    >
      <ol
        ref={row}
        aria-label='Versions, newest first'
        onWheel={sideways}
        className='flex min-w-0 items-start overflow-x-auto px-3 [scrollbar-width:thin]'
        style={{ height: panel.size - STAGE_TOOLBAR, paddingTop: PAD, gap }}
      >
        {versions.map(version => {
          const format = FORMATS[version.format];
          const width = (height * format.width) / format.height;
          const on = version === showing;
          const lit = on || version === compared;
          return (
            <li key={version.studioId} className='flex shrink-0'>
              {menuOn(
                version,
                isFolded(version) ? (
                  <FoldedCard version={version} height={height} onUnfold={() => toggleFold(version)} />
                ) : (
                  <div
                    aria-current={on ? 'true' : undefined}
                    className={cn(CARD, lit ? 'border-foreground/45 shadow-sm' : 'hover:border-foreground/30')}
                    style={{ width: Math.max(width, CARD_MIN) + 2 }}
                  >
                    <div
                      className={cn(CARD_TITLE, 'text-muted-foreground', lit && 'bg-muted')}
                      style={{ height: TITLE }}
                    >
                      {canFold(version) && (
                        <StageTip label={`Fold ${versionName(version)}`}>
                          <button
                            type='button'
                            aria-label={`Fold ${versionName(version)}`}
                            aria-expanded
                            onClick={() => toggleFold(version)}
                            className={cn(stageControl, '-ml-1 size-5')}
                          >
                            <HugeiconsIcon icon={ArrowDown01Icon} size={12} />
                          </button>
                        </StageTip>
                      )}
                      <span className={cn('tabular-nums', on && 'font-semibold text-foreground')}>
                        {versionName(version)}
                      </span>
                      {trying.includes(version.studioId) && <Unsaved />}
                      {isCurrent(version) && <span className='truncate'>Current</span>}
                      <LiveGlyph version={version} />
                      <SavedGlyph prototype={prototype} version={version} />
                      <Feedback version={version} />
                      {on && compare && <div className='-mr-1 ml-auto flex'>{compare}</div>}
                    </div>
                    <button
                      type='button'
                      aria-label={`Open ${versionName(version)}`}
                      onClick={() => onShow(version)}
                      className='flex justify-center bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
                      style={{ height }}
                    >
                      <Fitted
                        visual={visual}
                        version={version}
                        proto={proto}
                        box={{ width, height }}
                        still
                        className='rounded-none bg-transparent ring-0'
                      />
                    </button>
                  </div>
                ),
              )}
            </li>
          );
        })}
      </ol>
    </StagePanel>
  );
}

// A folded version: the same card, narrow, with its name on its side. Its arrow points the way it opens.
function FoldedCard({ version, height, onUnfold }: { version: VisualVersion; height: number; onUnfold: () => void }) {
  const name = versionName(version);
  return (
    <Tooltip>
      <TooltipTrigger
        closeOnClick
        render={
          <button
            type='button'
            aria-label={`Unfold ${name}`}
            aria-expanded={false}
            onClick={onUnfold}
            className={cn(
              CARD,
              'items-center text-muted-foreground hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
            )}
            style={{ width: FOLDED }}
          >
            <span className={cn(CARD_TITLE, 'w-full justify-center px-0')} style={{ height: TITLE }}>
              <HugeiconsIcon icon={ArrowDown01Icon} size={12} className='-rotate-90' />
            </span>
            <span className='flex w-full flex-col items-center gap-1.5 bg-muted/40 pt-2' style={{ height }}>
              <span className='text-[11px] leading-[16px] tabular-nums [writing-mode:vertical-rl]'>{name}</span>
              {version.live && <HugeiconsIcon icon={Globe02Icon} size={11} />}
              {version.note && <HugeiconsIcon icon={Note01Icon} size={11} />}
            </span>
          </button>
        }
      />
      <TooltipContent side='top' className='flex-col items-start gap-0.5'>
        <span className='opacity-70'>Unfold {name}</span>
        {version.note && <span className='leading-snug'>{version.note}</span>}
      </TooltipContent>
    </Tooltip>
  );
}

// What a version was made from, on its title bar: a marker, with the words on hover or focus.
function Feedback({ version }: { version: VisualVersion }) {
  if (!version.note) return null;
  const title = `Feedback behind ${versionName(version)}`;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button type='button' aria-label={`${title}: ${version.note}`} className={cn(stageControl, 'size-5')}>
            <HugeiconsIcon icon={Note01Icon} size={12} />
          </button>
        }
      />
      <TooltipContent side='top' className='flex-col items-start gap-0.5'>
        <span className='opacity-70'>{title}</span>
        <span className='leading-snug'>{version.note}</span>
      </TooltipContent>
    </Tooltip>
  );
}

function VersionMenu({ name, groups }: { name: string; groups: (VersionAction | false | null | undefined)[][] }) {
  return (
    <ContextMenuContent className='min-w-48'>
      <ContextMenuGroup>
        <ContextMenuLabel>{name}</ContextMenuLabel>
      </ContextMenuGroup>
      {groups
        .map(group => group.filter(action => action !== false && action != null))
        .filter(group => group.length)
        .map((group, g) => (
          <Fragment key={g}>
            {g > 0 && <ContextMenuSeparator />}
            <ContextMenuGroup>
              {group.map(({ label, icon, onSelect, choices }) =>
                choices ? (
                  <ContextMenuSub key={label}>
                    <ContextMenuSubTrigger>
                      <HugeiconsIcon icon={icon} />
                      {label}
                    </ContextMenuSubTrigger>
                    <ContextMenuSubContent className='min-w-40'>
                      {choices.map(choice => (
                        <ContextMenuItem key={choice.label} onClick={choice.onSelect}>
                          {choice.label}
                        </ContextMenuItem>
                      ))}
                    </ContextMenuSubContent>
                  </ContextMenuSub>
                ) : (
                  <ContextMenuItem key={label} onClick={onSelect}>
                    <HugeiconsIcon icon={icon} />
                    {label}
                  </ContextMenuItem>
                ),
              )}
            </ContextMenuGroup>
          </Fragment>
        ))}
    </ContextMenuContent>
  );
}

// Its adjustments are being tried and aren't saved. Its thumbnail shows it as it's saved.
function Unsaved() {
  const label = 'Has changes you haven’t saved';
  return (
    <StageTip label={label}>
      <span role='img' aria-label={label} className='grid size-4 shrink-0 place-items-center'>
        <span className='size-1.5 rounded-full bg-foreground' />
      </span>
    </StageTip>
  );
}

function LiveGlyph({ version }: { version: VisualVersion }) {
  if (!version.live) return null;
  const label = `Live on ${version.live}`;
  return (
    <StageTip label={label}>
      <span role='img' aria-label={label} className='grid size-4 shrink-0 place-items-center text-foreground'>
        <HugeiconsIcon icon={Globe02Icon} size={12} />
      </span>
    </StageTip>
  );
}

function Peek({ visual, version, proto }: { visual: Visual; version: VisualVersion; proto: Prototype }) {
  const { width, height } = FORMATS[version.format];
  const box = { width: PEEK, height: (PEEK * height) / width };
  return <Fitted visual={visual} version={version} proto={proto} box={box} still className='rounded-sm ring-0' />;
}

// A version saved to the cloud: a cloud, or an alert once it has been redrawn since.
function SavedGlyph({ prototype, version }: { prototype: VisualPrototype; version: VisualVersion }) {
  const saved = prototype.saved.filter(entry => entry.version === version.studioId);
  if (!saved.length) return null;
  const changed = saved.some(entry => entry.changed);
  const label = changed ? 'Changed since it was saved to the cloud' : 'Saved to the cloud';
  return (
    <StageTip label={label}>
      <span
        role='img'
        aria-label={label}
        className={cn('grid size-4 shrink-0 place-items-center', changed && 'text-foreground')}
      >
        <HugeiconsIcon icon={changed ? Alert02Icon : CloudIcon} size={12} />
      </span>
    </StageTip>
  );
}
