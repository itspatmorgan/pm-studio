import { useCallback, useEffect, useRef, useState } from 'react';
// A document's file while it's open for writing. What's typed saves by itself after a quiet moment, and what an agent
// changes in the file shows at once, together with anything typed since. The file is the source of truth: each save says
// which version it builds on, and one that's refused because the file has changed takes the change in and tries again.
import { useBlocker } from '@tanstack/react-router';
import { StateEffect, StateField, Transaction, type ChangeSet, type Range } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { SourceChanged, type SourceAccess } from '@/platform/core/source/access';
import { toast } from '@/platform/systems/studio/components/toast';
import { mergeText } from './mergeText';

const QUIET_MS = 600;
const MAX_WAIT_MS = 4000;
const RETRY_MS = 2000;
const RETRY_MAX_MS = 30000;
const SHOWN_MS = 2400;

type Disk = { content: string; version: string };

// Where the file's own changes came in, marked for a moment so they can be found.
const arrived = StateEffect.define<{ from: number; to: number }[]>();
const settled = StateEffect.define<null>();
export const arrivals = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    marks = marks.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(settled)) marks = Decoration.none;
      if (effect.is(arrived))
        marks = marks.update({
          add: effect.value.map(
            ({ from, to }): Range<Decoration> => Decoration.mark({ class: 'cm-arrived' }).range(from, to),
          ),
          sort: true,
        });
    }
    return marks;
  },
  provide: field => EditorView.decorations.from(field),
});

export function useDocumentFile(source: SourceAccess, initial: Disk) {
  const view = useRef<EditorView | null>(null);
  const disk = useRef(initial);
  const typed = useRef(false);
  const saving = useRef(false);
  const waiting = useRef(0);
  const since = useRef(0);
  const failures = useRef(0);
  const refused = useRef(false);
  const settling = useRef(0);
  // The words when the page is left, after the editor itself is gone.
  const text = useRef(initial.content);
  const [failed, setFailed] = useState<string | null>(null);

  const later = useCallback((ms?: number) => {
    window.clearTimeout(waiting.current);
    const wait = ms ?? Math.max(0, Math.min(QUIET_MS, MAX_WAIT_MS - (Date.now() - since.current)));
    waiting.current = window.setTimeout(() => void saveRef.current(), wait);
  }, []);

  const take = useCallback(
    (next: Disk) => {
      if (next.version === disk.current.version) return;
      const { changes, kept } = mergeText(disk.current.content, text.current, next.content);
      disk.current = next;
      const editor = view.current;
      if (editor && changes.length) {
        const set: ChangeSet = editor.state.changes(changes);
        const places: { from: number; to: number }[] = [];
        set.iterChangedRanges((_, __, from, to) => from < to && places.push({ from, to }));
        editor.dispatch({
          changes: set,
          effects: arrived.of(places),
          // Undo takes back what was typed, never what came from the file.
          annotations: [Transaction.addToHistory.of(false), Transaction.remote.of(true)],
        });
        window.clearTimeout(settling.current);
        settling.current = window.setTimeout(() => view.current?.dispatch({ effects: settled.of(null) }), SHOWN_MS);
      }
      if (kept)
        toast.add({
          title: 'You and your agent changed the same words. Yours are kept.',
        });
      typed.current = text.current !== next.content;
      if (typed.current) later();
    },
    [later],
  );

  const save = async () => {
    window.clearTimeout(waiting.current);
    if (saving.current || !typed.current) return;
    const content = text.current;
    if (content === disk.current.content) {
      typed.current = false;
      since.current = 0;
      return;
    }
    saving.current = true;
    typed.current = false; // typing during the save sets it again
    since.current = 0;
    let retry: number | null = null;
    try {
      const { version } = await source.write(content, disk.current.version);
      disk.current = { content, version };
      failures.current = 0;
      refused.current = false;
      setFailed(null);
    } catch (error) {
      typed.current = true;
      failures.current++;
      if (error instanceof SourceChanged) {
        const next = await source.read().catch(() => null);
        if (next) take(next);
        retry = 200;
        if (failures.current > 3) setFailed('The file keeps changing.');
      } else {
        refused.current = true;
        setFailed((error as Error).message);
        retry = Math.min(RETRY_MAX_MS, RETRY_MS * 2 ** (failures.current - 1));
      }
    } finally {
      saving.current = false;
    }
    if (retry !== null) later(retry);
    else if (typed.current) later();
  };
  const saveRef = useRef(save);
  saveRef.current = save;

  /** For the editor: called with each change to its text. */
  const changed = useCallback(
    (editor: EditorView, byHand: boolean) => {
      text.current = editor.state.doc.toString();
      if (!byHand) return;
      typed.current = true;
      if (!since.current) since.current = Date.now();
      later();
    },
    [later],
  );

  const settle = async () => {
    const until = Date.now() + 5000;
    const before = failures.current;
    while ((typed.current || saving.current) && Date.now() < until) {
      if (saving.current) await new Promise(resolve => setTimeout(resolve, 30));
      else {
        // A changed file is taken in and tried again; anything else that fails is said at once.
        await saveRef.current();
        if (failures.current > before + 2 || refused.current) return false;
      }
    }
    return !typed.current && !saving.current;
  };
  // Leaving saves first, and asks only when that fails.
  const blocker = useBlocker({
    shouldBlockFn: async () => (typed.current || saving.current) && !(await settle()),
    enableBeforeUnload: () => typed.current || saving.current,
    withResolver: true,
  });

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      if (saving.current) return; // its answer says whether the file had changed
      const next = await source.read().catch(() => null);
      if (active && next && !saving.current) take(next);
    };
    const onSource = (change: { path: string }) => {
      if (change.path === source.path) void refresh();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') void saveRef.current();
    };
    import.meta.hot?.on('studio:source', onSource);
    document.addEventListener('visibilitychange', onVisibility);
    // The file may have changed between its page loading and now.
    void refresh();
    return () => {
      active = false;
      import.meta.hot?.off('studio:source', onSource);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearTimeout(waiting.current);
      window.clearTimeout(settling.current);
      void saveRef.current();
    };
  }, [source, take]);

  return { view, changed, failed, retry: () => void saveRef.current(), blocker };
}
