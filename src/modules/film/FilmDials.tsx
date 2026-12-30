// What can be set in this film, in the panel beside it, under the same names the timeline gives things: Shots, Moves and Sounds. Whoever
// makes the film chooses the dials (dials.json), so the panel says so, and has the words to ask for another.
import { useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Copy01Icon } from '@hugeicons/core-free-icons';
import { Slider } from 'dialkit';
import 'dialkit/styles.css';
import { Button, toast } from '#studio/components';
import { cn } from '#studio/runtime';
import { StagePanel, type useStagePanel } from '#studio/ui';
import { type Amount, isStretch, KINDS } from './dials.ts';
import type { Desk } from './FilmPage';
import styles from './FilmPage.module.css';
import { useLive } from './FilmStage';
import { KIND } from './kinds';

const UNITS: Record<string, string> = { s: 'seconds', dB: 'decibels' };

export function FilmDials({ live, directing, editable, panel, over, title, path }: Desk & { panel: ReturnType<typeof useStagePanel>; over: boolean; title: string; path: string }) {
  const dials = useLive(live, state => state.dials) ?? {};
  useSyncExternalStore(directing.subscribe, directing.now);
  const all = Object.entries(dials);
  const groups = KINDS.map(kind => ({
    kind,
    amounts: all.flatMap(([name, dial]) => (!isStretch(dial) && dial.group === kind ? [{ name, dial }] : [])),
    // Moves with a time of their own are dragged where they happen.
    dragged: kind === 'Moves' && all.some(([, dial]) => isStretch(dial)),
  })).filter(({ amounts, dragged }) => amounts.length > 0 || dragged);
  const ask = () =>
    void navigator.clipboard
      .writeText(`Add a dial to the film "${title}" (${path}), in the dials.json of its edit, so I can set this by hand: `)
      .then(() => toast.add({ title: 'Request copied', description: 'Paste it to your agent and finish the sentence.' }));
  return (
    <StagePanel panel={panel} label='Dials' over={over}>
      <div className='flex min-h-full flex-col gap-5 px-3 pt-1 pb-4'>
        <p className='text-xs text-pretty text-muted-foreground'>{groups.length ? 'What your agent made adjustable in this film. Changes play right away.' : 'Nothing in this film can be set by hand yet.'}</p>
        <fieldset disabled={!editable} className={cn('flex flex-col gap-5', !editable && 'pointer-events-none')} onPointerDownCapture={directing.mark} onKeyDownCapture={e => !e.repeat && e.key !== 'Tab' && !e.metaKey && !e.ctrlKey && directing.mark()}>
          {groups.map(({ kind, amounts, dragged }) => (
            <section key={kind} aria-label={kind}>
              <h2 className='mb-1.5 flex h-6 items-center gap-2 text-xs font-medium text-foreground'>
                <HugeiconsIcon icon={KIND[kind].icon} size={14} className='text-muted-foreground' />
                {kind}
                <span className='ml-auto font-normal text-muted-foreground'>{unitOf(amounts)}</span>
              </h2>
              {amounts.length > 0 && (
                <div className={`dialkit-root ${styles.dials}`}>
                  {amounts.map(({ name, dial }) => (
                    <div key={name} title={dial.about}>
                      <Slider label={dial.label} value={dial.value} min={dial.min} max={dial.max} step={dial.step} onChange={value => directing.set(name, value)} />
                    </div>
                  ))}
                </div>
              )}
              {dragged && <p className={cn('text-xs text-pretty text-muted-foreground', amounts.length > 0 && 'mt-2')}>Drag a move on the timeline to change when it happens.</p>}
            </section>
          ))}
        </fieldset>
        {editable && (
          <Button variant='outline' size='sm' className='mt-auto w-full' onClick={ask}>
            <HugeiconsIcon icon={Copy01Icon} />
            Ask for another dial
          </Button>
        )}
      </div>
    </StagePanel>
  );
}

/** What a group's numbers are in, when it's one thing. */
function unitOf(amounts: { dial: Amount }[]) {
  const units = new Set(amounts.map(({ dial }) => dial.unit));
  const [unit] = units;
  return units.size === 1 && unit ? (UNITS[unit] ?? unit) : undefined;
}
