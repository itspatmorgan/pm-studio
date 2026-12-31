// What can be set in this video, in the panel beside it, under the same names the timeline gives things: Shots, Moves and Sounds. Whoever
// makes the video chooses the dials (dials.json). What's set is being tried until it's saved, in this version or as the next.
import { useState, useSyncExternalStore } from 'react';
import { toast } from '#studio/components';
import { AdjustmentGroup, AdjustmentSlider, Adjustments, type useAdjustments } from '#studio/ui';
import { type Amount, isStretch, KINDS } from './dials.ts';
import type { Desk } from './VideoPage';
import { useLive } from './VideoStage';
import { KIND } from './kinds';

const UNITS: Record<string, string> = { s: 'seconds', dB: 'decibels' };

export function VideoDials({ live, directing, editable, place, version, next, onMade }: Desk & { place: ReturnType<typeof useAdjustments>; version?: string; next?: string; onMade(version: string): void }) {
  const dials = useLive(live, state => state.dials) ?? {};
  const { changed, saving } = useSyncExternalStore(directing.subscribe, directing.now);
  // The next version has been saved, and the page is about to show it.
  const [made, setMade] = useState<string>();
  const failed = (error: unknown) => void toast.add({ title: `Couldn’t save: ${(error as Error).message}` });
  const saveAsNew = async (name: string) => {
    setMade(name);
    try {
      await directing.saveAsNew(name);
      onMade(name);
    } catch (error) {
      setMade(undefined);
      failed(error);
    }
  };
  const all = Object.entries(dials);
  const groups = KINDS.map(kind => ({
    kind,
    amounts: all.flatMap(([name, dial]) => (!isStretch(dial) && dial.group === kind ? [{ name, dial }] : [])),
    // Moves with a time of their own are dragged where they happen.
    dragged: kind === 'Moves' && all.some(([, dial]) => isStretch(dial)),
  })).filter(({ amounts, dragged }) => amounts.length > 0 || dragged);
  return (
    <Adjustments
      place={place}
      editable={editable}
      saving={editable && groups.length > 0 && { version, next, changed, busy: saving || (next !== undefined && made === next), onReset: directing.reset, onSave: () => void directing.save().catch(failed), onSaveAsNew: () => void saveAsNew(next!) }}
      onBegin={directing.mark} empty={groups.length === 0 && 'Nothing in this video can be set by hand yet. Tell your agent what you’d like to adjust, such as how long a shot lasts.'}>
      {groups.map(({ kind, amounts, dragged }) => (
        <AdjustmentGroup key={kind} label={kind} icon={KIND[kind].icon} unit={unitOf(amounts)} note={dragged && 'Drag a move on the timeline to change when it happens.'}>
          {amounts.map(({ name, dial: { label, about, value, min, max, step } }) => (
            <AdjustmentSlider key={name} {...{ label, about, value, min, max, step }} onChange={to => directing.set(name, to)} />
          ))}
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
