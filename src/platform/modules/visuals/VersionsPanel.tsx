// The panel along the bottom of a visual's page: every version, newest first, as a card with its thumbnail, whether it's current
// or live, and why it was made. Choosing one puts it on the stage. It drags taller and the thumbnails grow with it, and it folds
// to a line that still steps through them.
import { useLayoutEffect, useRef, type WheelEvent } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Alert02Icon, CloudIcon, Globe02Icon } from '@hugeicons/core-free-icons';
import type { Prototype } from '#studio/data';
import { cn } from '#studio/runtime';
import { ActionMenu, STAGE_TOOLBAR, StagePanel, stageChoice, useStagePanel, type MenuAction } from '#studio/ui';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { Fitted } from './Fitted.tsx';
import { versionName } from './shared.tsx';
import type { Visual, VisualPrototype, VisualVersion } from './visuals.ts';

const PANEL = { initial: 232, min: 160, max: 420, share: 0.45 };
// In pixels: the room around the cards, a card's title bar, and two lines of a note.
const PAD = 8;
const TITLE = 28;
const NOTE = 40;
/** Every card's least width, so a note can be read under a narrow thumbnail. */
const CARD_MIN = 168;
/** How long the pointer rests on a version in the folded line before its preview shows. */
const PEEK_DELAY = 700;
const PEEK = 192;

// A wheel that only turns one way still moves along the row.
const sideways = (event: WheelEvent<HTMLElement>) => {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.currentTarget.scrollLeft += event.deltaY;
};

export function VersionsPanel({
  prototype,
  visual,
  proto,
  showing,
  compared,
  onShow,
  actionsFor,
}: {
  prototype: VisualPrototype;
  visual: Visual;
  proto: Prototype;
  /** The one on the stage. */
  showing: VisualVersion;
  /** The one beside it, while two are compared. */
  compared?: VisualVersion;
  onShow: (version: VisualVersion) => void;
  actionsFor: (version: VisualVersion) => (MenuAction | false | null | undefined)[][];
}) {
  const panel = useStagePanel('visuals:versions', PANEL);
  const { open } = panel;
  const versions = [...visual.versions].reverse();
  // Notes have room only when one of them says something.
  const noted = versions.some(({ note }) => note);
  const height = Math.max(40, panel.size - STAGE_TOOLBAR - PAD * 2 - TITLE - (noted ? NOTE : 0) - 2);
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

  const facts = (version: VisualVersion) => (
    <>
      {version.studioId === visual.current.studioId && <span className='text-muted-foreground'>Current</span>}
      {version.live && (
        <span title={`Live on ${version.live}`} className='flex items-center gap-1 text-muted-foreground'>
          <HugeiconsIcon icon={Globe02Icon} size={12} />
          Live
        </span>
      )}
      <SavedGlyph prototype={prototype} version={version} />
    </>
  );

  return (
    <StagePanel
      panel={panel}
      label='Versions'
      toolbar={<span className='text-xs text-muted-foreground tabular-nums'>{versions.length}</span>}
      folded={
        <>
          <span className='shrink-0 text-xs font-medium text-foreground'>Versions</span>
          <ol
            aria-label='Versions, newest first'
            onWheel={sideways}
            className='-my-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]'
          >
            {/* Previews wait for a pause and don't chain from one to the next, so clicking back and forth stays quick. */}
            <TooltipProvider delay={PEEK_DELAY} timeout={0}>
              {versions.map(version => (
                <li key={version.studioId} className='flex shrink-0'>
                  <Tooltip>
                    <TooltipTrigger
                      closeOnClick
                      render={
                        <button
                          type='button'
                          aria-current={version === showing ? 'true' : undefined}
                          onClick={() => onShow(version)}
                          className={cn(stageChoice(version === showing), 'flex items-center gap-1.5')}
                        >
                          {versionName(version)}
                          {facts(version)}
                        </button>
                      }
                    />
                    <TooltipContent side='top' className='max-w-none flex-col items-stretch gap-1.5 p-2'>
                      <Peek visual={visual} version={version} proto={proto} />
                      {version.note && (
                        <span className='leading-snug' style={{ maxWidth: PEEK }}>
                          {version.note}
                        </span>
                      )}
                    </TooltipContent>
                  </Tooltip>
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
        className='flex min-w-0 items-start gap-2.5 overflow-x-auto px-3 [scrollbar-width:thin]'
        style={{ height: panel.size - STAGE_TOOLBAR, paddingTop: PAD }}
      >
        {versions.map(version => {
          const format = FORMATS[version.format];
          const width = (height * format.width) / format.height;
          const on = version === showing;
          return (
            <li
              key={version.studioId}
              aria-current={on ? 'true' : undefined}
              className={cn(
                'group/card-wrap flex shrink-0 flex-col overflow-hidden rounded-lg border bg-card transition-colors',
                on || version === compared
                  ? 'border-foreground/45 shadow-sm'
                  : 'border-border hover:border-foreground/30',
              )}
              style={{ width: Math.max(width, CARD_MIN) + 2 }}
            >
              <div
                className={cn('flex shrink-0 items-center gap-2 pr-0.5 pl-2 text-xs', on && 'bg-muted')}
                style={{ height: TITLE }}
              >
                <span className='font-medium text-foreground tabular-nums'>{versionName(version)}</span>
                {facts(version)}
                <div className='ml-auto'>
                  <ActionMenu
                    label={`Actions for ${versionName(version)}`}
                    placement='row'
                    groups={actionsFor(version)}
                  />
                </div>
              </div>
              <button
                type='button'
                aria-label={`Open ${versionName(version)}`}
                onClick={() => onShow(version)}
                className='flex shrink-0 justify-center border-t border-border bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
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
              {noted && (
                <div className='shrink-0 border-t border-border px-2 py-1' style={{ height: NOTE }}>
                  {version.note && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <p className='line-clamp-2 text-[11px] leading-[15px] text-muted-foreground'>
                            {version.note}
                          </p>
                        }
                      />
                      <TooltipContent side='top' className='max-w-xs leading-snug'>
                        {version.note}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </StagePanel>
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
    <span role='img' aria-label={label} title={label} className={changed ? 'text-foreground' : undefined}>
      <HugeiconsIcon icon={changed ? Alert02Icon : CloudIcon} size={12} />
    </span>
  );
}
