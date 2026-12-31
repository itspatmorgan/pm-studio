// What can be set by hand in the version on the stage, in the panel on the right (lib/adjust.ts). A change shows in the drawing
// as it's made and is saved into the version's file once it settles.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { AdjustmentChoice, AdjustmentGroup, AdjustmentSlider } from '#studio/ui';
import { callModule } from '#studio/data';
import { toast } from '#studio/components';
import { ADJUST, isChoice, settingOf, type Adjust, type AdjustMessage, type Setting } from './lib/adjust.ts';
import { playbackTarget } from './lib/playback.ts';
import type { VisualVersion } from './visuals.ts';

const SETTLES = 400;
// The file and the drawing made from it arrive separately, so the drawing is told what to show a little longer.
const ARRIVES = 1000;
const NONE: Adjust = {};
const same = (a: Setting, b: Setting) => Object.keys(a).every(name => a[name] === b[name]);

/** One version's adjustments as they're being set. `stage` holds its frame. */
export function useAdjusting(item: string, version: VisualVersion, stage: RefObject<HTMLElement | null>) {
  const id = version.studioId;
  const adjust = version.adjust ?? NONE;
  const saved = settingOf(adjust);
  // What someone has set that the file might not say yet, and whose it is.
  const [draft, setDraft] = useState<{ id: string; setting: Setting } | null>(null);
  const [steps, setSteps] = useState<{ id: string; before: Setting[]; after: Setting[] }>({
    id,
    before: [],
    after: [],
  });
  const own = draft?.id === id ? draft.setting : null;
  const setting = { ...saved, ...own };
  const { before, after } = steps.id === id ? steps : { before: [], after: [] };

  const now = useRef(own);
  now.current = own;
  const tell = useCallback(() => {
    const frame = stage.current?.querySelector<HTMLIFrameElement>(`[data-version="${id}"] iframe`)?.contentWindow;
    frame?.postMessage({ type: ADJUST, setting: now.current } satisfies AdjustMessage, playbackTarget());
    return frame;
  }, [stage, id]);
  useEffect(() => void tell(), [tell, draft]);
  // A drawing that loads partway through is told where things are.
  useEffect(() => {
    const hear = (event: MessageEvent) => {
      if (event.data?.type === ADJUST && event.data.ask && event.origin === window.location.origin) tell();
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [tell]);

  // Saved once it settles, or at once when the page moves on from this version.
  const pending = useRef<{ timer: number; save: () => void }>(undefined);
  const flush = useCallback(() => {
    if (!pending.current) return;
    window.clearTimeout(pending.current.timer);
    pending.current.save();
  }, []);
  useEffect(() => flush, [flush, id]);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const show = (next: Setting) => {
    setDraft({ id, setting: next });
    if (pending.current) window.clearTimeout(pending.current.timer);
    const save = () => {
      pending.current = undefined;
      // One at a time, so the last one set is the last one written.
      saving.current = saving.current.then(() =>
        callModule('visuals', 'adjust', { item, version: id, setting: next }).catch(error => {
          setDraft(null);
          toast.add({ title: `Couldn’t save: ${(error as Error).message}` });
        }),
      );
    };
    pending.current = { save, timer: window.setTimeout(save, SETTLES) };
  };

  // Once the file says the same, the drawing follows the file again.
  const settled = Boolean(own && same(own, saved));
  useEffect(() => {
    if (!settled) return;
    const timer = window.setTimeout(setDraft, ARRIVES, null);
    return () => window.clearTimeout(timer);
  }, [settled, draft]);

  const step = (from: Setting[], to: Setting[], back: boolean) => {
    // A drag that ended where it began left nothing to see.
    const left = [...from];
    let next = left.pop();
    while (next && same(next, setting)) next = left.pop();
    const kept = next ? [...to, setting] : to;
    setSteps({ id, before: back ? left : kept, after: back ? kept : left });
    if (next) show(next);
  };
  // How it was before anything was set here, while it's set another way now.
  const was = before[0] && !same(before[0], setting) ? before[0] : undefined;
  /** Puts how it's set in a new version, and this one back to how it was. Answers with the new one's ID. */
  const saveAsNew = async () => {
    if (!was) return undefined;
    if (pending.current) window.clearTimeout(pending.current.timer);
    pending.current = undefined;
    await saving.current;
    try {
      const made = (await callModule('visuals', 'adjust-new', { item, version: id, setting, was })) as {
        version: string;
      };
      setDraft({ id, setting: was });
      setSteps({ id, before: [], after: [] });
      return made.version;
    } catch (error) {
      toast.add({ title: `Couldn’t save: ${(error as Error).message}` });
      // It's still set here, so it's kept here.
      show(setting);
      return undefined;
    }
  };
  return {
    changed: Boolean(was),
    saveAsNew,
    adjust,
    setting,
    canUndo: before.some(each => !same(each, setting)),
    canRedo: after.length > 0,
    /** The start of a drag, a press or a key: what undo goes back to. */
    begin: () => {
      if (before.length && same(before.at(-1)!, setting)) return;
      setSteps({ id, before: [...before, setting], after });
    },
    set: (name: string, value: number | string) => {
      if (setting[name] === value) return;
      show({ ...setting, [name]: value });
      if (after.length) setSteps({ id, before, after: [] });
    },
    undo: () => step(before, after, true),
    redo: () => step(after, before, false),
  };
}

export function AdjustmentList({
  adjust,
  setting,
  set,
}: Pick<ReturnType<typeof useAdjusting>, 'adjust' | 'setting' | 'set'>) {
  const all = Object.entries(adjust);
  const groups = [...new Set(all.map(([, { group }]) => group))];
  return groups.map(group => (
    <AdjustmentGroup key={group} label={group}>
      {all.map(([name, each]) =>
        each.group !== group ? null : isChoice(each) ? (
          <AdjustmentChoice key={name} {...each} value={String(setting[name])} onChange={value => set(name, value)} />
        ) : (
          <AdjustmentSlider key={name} {...each} value={Number(setting[name])} onChange={value => set(name, value)} />
        ),
      )}
    </AdjustmentGroup>
  ));
}
