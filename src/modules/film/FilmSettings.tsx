// How a film is set and what's been said about it, in the panel beside it. It has the height of the stage to itself and scrolls, so
// it holds two dials or forty: an edit with many puts them in groups that fold.
import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, ArrowDown01Icon, Cancel01Icon } from '@hugeicons/core-free-icons';
import { Slider } from 'dialkit';
import 'dialkit/styles.css';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '#studio/components';
import { cn } from '#studio/runtime';
import { stageChoice, stageControl, StageTip } from '#studio/ui';
import { type Amount, isStretch, sameSetting, settingOf } from './dials.ts';
import type { Desk } from './FilmPage';
import styles from './FilmPage.module.css';
import { useLive } from './FilmStage';
import { groupsOf } from './lanes.ts';

export function FilmSettings({ over, onClose, ...desk }: Desk & { over: boolean; onClose(): void }) {
  const { live, directing } = desk;
  const [tab, setTab] = useState<'dials' | 'notes'>('dials');
  const dials = useLive(live, state => state.dials);
  const { film } = useSyncExternalStore(directing.subscribe, directing.now);
  const amounts = Object.entries(dials ?? {}).flatMap(([name, dial]) => (isStretch(dial) ? [] : [{ name, dial }]));
  const tabs = [
    { id: 'dials' as const, label: 'Dials', count: amounts.length },
    { id: 'notes' as const, label: 'Notes', count: film.notes.length },
  ];
  return (
    <aside aria-label='Settings' className={cn('flex w-[288px] shrink-0 flex-col border-l border-border', over && 'absolute inset-y-0 right-0 z-30 bg-background shadow-lg')}>
      {/* Its middle is the page header's. */}
      <div className='flex h-[52px] shrink-0 items-center gap-1 px-3 pt-3'>
        <div role='tablist' aria-label='Settings' className='flex items-center gap-1'>
          {tabs.map(({ id, label, count }) => (
            <button key={id} type='button' role='tab' aria-selected={tab === id} className={stageChoice(tab === id)} onClick={() => setTab(id)}>
              {label} <span className='font-normal text-muted-foreground'>{count}</span>
            </button>
          ))}
        </div>
        <StageTip label='Hide settings'>
          <button type='button' aria-label='Hide settings' className={cn(stageControl, '-mr-1 ml-auto size-6')} onClick={onClose}>
            <HugeiconsIcon icon={Cancel01Icon} size={14} />
          </button>
        </StageTip>
      </div>
      <div className='min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-4 [scrollbar-width:thin]'>
        {tab === 'dials' ? (
          <>
            {dials && <Kept {...desk} />}
            {amounts.length > 0 ? <Dials {...desk} amounts={amounts} /> : <Empty>{dials ? 'What can be set in this film is on its timeline.' : 'Nothing in this film can be set by hand yet. Ask your agent for a dial, such as how fast a move is.'}</Empty>}
          </>
        ) : (
          <Notes {...desk} />
        )}
      </div>
    </aside>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className='text-xs text-muted-foreground'>{children}</p>;

/** The ways of setting it kept to compare. Each plays from the start when it's chosen. */
function Kept({ live, directing, editable }: Desk) {
  const dials = useLive(live, state => state.dials)!;
  const { film } = useSyncExternalStore(directing.subscribe, directing.now);
  const now = settingOf(dials);
  const known = film.kept.some(({ set }) => sameSetting(now, set));
  if (!editable && !film.kept.length) return null;
  return (
    <div role='group' aria-label='Kept settings' className='mb-5'>
      <div className='mb-1.5 flex h-6 items-center gap-1.5 text-xs'>
        <span className='font-medium text-foreground'>Kept</span>
        <span className='text-muted-foreground tabular-nums'>{film.kept.length}</span>
        {editable && (
          <StageTip label={known ? 'It’s kept as it’s set now' : 'Keep how it’s set now, to compare'}>
            <button type='button' aria-disabled={known} className={cn(stageChoice(false), '-mr-1 ml-auto flex items-center gap-1 pl-1.5', known && 'cursor-default opacity-50 hover:bg-transparent hover:text-muted-foreground')} onClick={known ? undefined : directing.keepThis}>
              <HugeiconsIcon icon={Add01Icon} size={12} />
              Keep this one
            </button>
          </StageTip>
        )}
      </div>
      <div className='flex flex-wrap gap-1 empty:hidden'>
      {film.kept.map(({ name, set }) => {
        const on = sameSetting(now, set);
        const play = () => {
          if (!on) directing.use(set);
          live.seek(0);
          live.play();
        };
        return (
          <ContextMenu key={name}>
            <ContextMenuTrigger className='flex'>
              <StageTip label={`Play it as ${name}`}>
                <button type='button' aria-pressed={on} className={stageChoice(on)} onClick={play}>
                  {name}
                </button>
              </StageTip>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={play}>Play it as {name}</ContextMenuItem>
              {editable && <ContextMenuItem onClick={() => directing.forget(name)}>Remove {name}</ContextMenuItem>}
            </ContextMenuContent>
          </ContextMenu>
        );
      })}
      </div>
    </div>
  );
}

function Dials({ directing, editable, amounts }: Desk & { amounts: { name: string; dial: Amount }[] }) {
  const groups = groupsOf(amounts, ({ dial }) => dial.group ?? '').sort(([a], [b]) => Number(a !== '') - Number(b !== ''));
  return (
    <fieldset disabled={!editable} className={cn('flex flex-col gap-4', !editable && 'pointer-events-none')} onPointerDownCapture={directing.mark} onKeyDownCapture={e => !e.repeat && e.key !== 'Tab' && !e.metaKey && !e.ctrlKey && directing.mark()}>
      {groups.map(([group, dials]) => {
        const sliders = (
          <div className={`dialkit-root ${styles.dials}`}>
            {dials.map(({ name, dial }) => (
              <div key={name} title={dial.about}>
                <Slider label={dial.label} value={dial.value} min={dial.min} max={dial.max} step={dial.step} unit={dial.unit} onChange={value => directing.set(name, value)} />
              </div>
            ))}
          </div>
        );
        if (!group) return <div key=''>{sliders}</div>;
        return (
          <details key={group} open className='group'>
            <summary className='-mx-1 mb-1 flex h-6 cursor-pointer list-none items-center gap-1.5 rounded-md px-1 text-xs text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'>
              <HugeiconsIcon icon={ArrowDown01Icon} size={12} className='-rotate-90 text-muted-foreground group-open:rotate-0' />
              <span className='font-medium'>{group}</span>
              <span className='text-muted-foreground tabular-nums'>{dials.length}</span>
            </summary>
            {sliders}
          </details>
        );
      })}
    </fieldset>
  );
}

function Notes({ live, directing, editable }: Desk) {
  const { film } = useSyncExternalStore(directing.subscribe, directing.now);
  if (!film.notes.length) return <Empty>No notes yet. Pause where something feels off and press N.</Empty>;
  return (
    <ul className='-mx-1.5 flex flex-col gap-0.5'>
      {film.notes.map(note => (
        <li key={note.id} className='group flex items-start rounded-md hover:bg-muted'>
          <button
            type='button'
            className='flex min-w-0 flex-1 cursor-pointer gap-2 rounded-md px-1.5 py-1.5 text-left text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring'
            onClick={() => {
              live.pause();
              live.seek(note.at);
            }}
          >
            <span className='w-9 shrink-0 text-muted-foreground tabular-nums'>{note.at.toFixed(1)}s</span>
            <span className='min-w-0 text-foreground'>{note.says}</span>
          </button>
          {editable && (
            <button type='button' aria-label='Remove this note' className={cn(stageControl, 'm-1 size-5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100')} onClick={() => directing.unsay(note.id)}>
              <HugeiconsIcon icon={Cancel01Icon} size={12} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
