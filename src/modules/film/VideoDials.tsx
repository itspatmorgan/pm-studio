// What can be set in this video, in the panel beside it, under the same names the timeline gives things: Shots, Moves and Sounds. Whoever
// makes the video chooses the dials (dials.json).
import { useSyncExternalStore } from 'react';
import { AdjustmentGroup, AdjustmentSlider, Adjustments, type useAdjustments } from '#studio/ui';
import { type Amount, isStretch, KINDS } from './dials.ts';
import type { Desk } from './VideoPage';
import { useLive } from './VideoStage';
import { KIND } from './kinds';

const UNITS: Record<string, string> = { s: 'seconds', dB: 'decibels' };

export function VideoDials({ live, directing, editable, place }: Desk & { place: ReturnType<typeof useAdjustments> }) {
  const dials = useLive(live, state => state.dials) ?? {};
  useSyncExternalStore(directing.subscribe, directing.now);
  const all = Object.entries(dials);
  const groups = KINDS.map(kind => ({
    kind,
    amounts: all.flatMap(([name, dial]) => (!isStretch(dial) && dial.group === kind ? [{ name, dial }] : [])),
    // Moves with a time of their own are dragged where they happen.
    dragged: kind === 'Moves' && all.some(([, dial]) => isStretch(dial)),
  })).filter(({ amounts, dragged }) => amounts.length > 0 || dragged);
  return (
    <Adjustments place={place} editable={editable} onBegin={directing.mark} empty={groups.length === 0 && 'Nothing in this video can be set by hand yet. Tell your agent what you’d like to adjust, such as how long a shot lasts.'}>
      {groups.map(({ kind, amounts, dragged }) => (
        <AdjustmentGroup key={kind} label={kind} icon={KIND[kind].icon} unit={unitOf(amounts)}>
          {amounts.map(({ name, dial: { label, about, value, min, max, step } }) => (
            <AdjustmentSlider key={name} {...{ label, about, value, min, max, step }} onChange={to => directing.set(name, to)} />
          ))}
          {dragged && <p className='text-xs text-pretty text-muted-foreground'>Drag a move on the timeline to change when it happens.</p>}
        </AdjustmentGroup>
      ))}
    </Adjustments>
  );
}

/** What a group's numbers are in, when it's one thing. */
function unitOf(amounts: { dial: Amount }[]) {
  const units = new Set(amounts.map(({ dial }) => dial.unit));
  const [unit] = units;
  return units.size === 1 && unit ? (UNITS[unit] ?? unit) : undefined;
}
