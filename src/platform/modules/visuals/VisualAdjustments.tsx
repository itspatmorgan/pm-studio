// What can be set by hand in the version on the stage, in the panel on the right (lib/adjust.ts). A change shows in the drawing
// as it's made, and is only being tried until it's saved, into the version's file or as the next version.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { AdjustmentChoice, AdjustmentGroup, AdjustmentSlider } from '#studio/ui';
import { callModule } from '#studio/data';
import { toast } from '#studio/components';
import { ADJUST, isChoice, settingOf, type Adjust, type AdjustMessage, type Setting } from './lib/adjust.ts';
import { playbackTarget } from './lib/playback.ts';
import type { VisualVersion } from './visuals.ts';

// The file and the drawing made from it arrive separately, so the drawing is told what to show a little longer.
const ARRIVES = 1000;
const NONE: Adjust = {};
const same = (a: Setting, b: Setting) => Object.keys(a).every(name => a[name] === b[name]);
/** What's set differently from how it's saved. */
const changes = (setting: Setting | undefined, saved: Setting): Setting =>
  Object.fromEntries(Object.entries(setting ?? {}).filter(([name, value]) => name in saved && saved[name] !== value));

// What's being tried in each version, by its ID, so looking at another one or reloading the page doesn't lose it.
const TRYING = 'visuals:trying';
function useTrying() {
  const [trying, setTrying] = useState<Record<string, Setting>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(TRYING) ?? '{}') as Record<string, Setting>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(TRYING, JSON.stringify(trying));
    } catch {}
  }, [trying]);
  const put = useCallback(
    (id: string, setting: Setting) =>
      setTrying(({ [id]: _, ...others }) => (Object.keys(setting).length ? { ...others, [id]: setting } : others)),
    [],
  );
  return [trying, put] as const;
}

/** One version's adjustments as they're being set. `stage` holds its frame. */
export function useAdjusting(item: string, version: VisualVersion, stage: RefObject<HTMLElement | null>) {
  const id = version.studioId;
  const adjust = version.adjust ?? NONE;
  const inFile = settingOf(adjust);
  const [trying, put] = useTrying();
  // What was just saved, and what the file said before, until the file says it.
  const [written, setWritten] = useState<{ id: string; setting: Setting; was: Setting } | null>(null);
  const [steps, setSteps] = useState<{ id: string; before: Setting[]; after: Setting[] }>({
    id,
    before: [],
    after: [],
  });
  const writing = written?.id === id ? written : null;
  const saved = writing?.setting ?? inFile;
  const own = changes(trying[id], saved);
  const setting = { ...saved, ...own };
  const changed = Object.keys(own).length > 0;
  const { before, after } = steps.id === id ? steps : { before: [], after: [] };

  // The drawing follows its file, except where it's told otherwise.
  const told = changed || writing ? setting : null;
  const now = useRef(told);
  now.current = told;
  const tell = useCallback(() => {
    const frame = stage.current?.querySelector<HTMLIFrameElement>(`[data-version="${id}"] iframe`)?.contentWindow;
    frame?.postMessage({ type: ADJUST, setting: now.current } satisfies AdjustMessage, playbackTarget());
  }, [stage, id]);
  const telling = JSON.stringify(told);
  useEffect(tell, [tell, telling]);
  // A drawing that loads partway through is told where things are.
  useEffect(() => {
    const hear = (event: MessageEvent) => {
      if (event.data?.type === ADJUST && event.data.ask && event.origin === window.location.origin) tell();
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [tell]);

  const arrived = Boolean(writing && !same(writing.was, inFile));
  useEffect(() => {
    if (!arrived) return;
    const timer = window.setTimeout(setWritten, ARRIVES, null);
    return () => window.clearTimeout(timer);
  }, [arrived, written]);

  const show = (next: Setting) => put(id, changes(next, saved));
  const step = (from: Setting[], to: Setting[], back: boolean) => {
    // A drag that ended where it began left nothing to see.
    const left = [...from];
    let next = left.pop();
    while (next && same(next, setting)) next = left.pop();
    const kept = next ? [...to, setting] : to;
    setSteps({ id, before: back ? left : kept, after: back ? kept : left });
    if (next) show(next);
  };
  /** The start of a drag, a press or a key: what undo goes back to. */
  const begin = () => {
    if (before.length && same(before.at(-1)!, setting)) return;
    setSteps({ id, before: [...before, setting], after });
  };
  const failed = (error: unknown) => toast.add({ title: `Couldn’t save: ${(error as Error).message}` });
  return {
    adjust,
    setting,
    /** Whether it's set differently from how it's saved. */
    changed,
    /** The versions with something being tried. */
    trying: Object.keys(trying),
    canUndo: before.some(each => !same(each, setting)),
    canRedo: after.length > 0,
    begin,
    set: (name: string, value: number | string) => {
      if (setting[name] === value) return;
      show({ ...setting, [name]: value });
      if (after.length) setSteps({ id, before, after: [] });
    },
    undo: () => step(before, after, true),
    redo: () => step(after, before, false),
    /** Back to how it's saved, which undo can take back. */
    reset: () => {
      setSteps({ id, before: [...before, setting], after: [] });
      put(id, {});
    },
    /** Into the version's own file. */
    save: async () => {
      setWritten({ id, setting, was: inFile });
      put(id, {});
      try {
        await callModule('visuals', 'adjust', { item, version: id, setting });
      } catch (error) {
        failed(error);
        setWritten(null);
        put(id, own);
      }
    },
    /** As the next version, leaving this one as it's saved. Answers with the new one's ID. */
    saveAsNew: async () => {
      try {
        const made = await callModule('visuals', 'adjust-new', { item, version: id, setting });
        return (made as { version: string }).version;
      } catch (error) {
        failed(error);
        return undefined;
      }
    },
    /** What was being tried in a version is a version of its own now. */
    moved: useCallback((from: string) => put(from, {}), [put]),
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
