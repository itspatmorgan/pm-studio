// How hosted files stand, for the marks beside them (ModuleApp.useFileStatus) and the Media page. The dev server says when
// what's uploaded changed (vite.ts), so nothing asks on a timer.
import { useEffect, useState } from 'react';
import { callModule, type FileStatus } from '#studio/data';
import type { State } from './node/media.ts';

const STATUS: Record<State, FileStatus> = {
  uploaded: { label: 'In the cloud', tone: 'done' },
  'on request': { label: 'In the cloud, downloaded when it’s needed', tone: 'done' },
  'left over': { label: 'In the cloud', tone: 'done' },
  'only here': { label: 'Earlier version, only on this computer', tone: 'done' },
  elsewhere: { label: 'Earlier version, on the computer that made it', tone: 'done' },
  'not uploaded': { label: 'Not in the cloud yet', tone: 'pending' },
  'changed here': { label: 'Changes not in the cloud yet', tone: 'pending' },
  'missing here': { label: 'Not on this computer', tone: 'problem' },
  'out of date': { label: 'Out of date on this computer', tone: 'problem' },
};
const NOT_SET_UP: FileStatus = { label: 'Only on this computer until Media is set up', tone: 'problem' };

const listeners = new Set<() => void>();
import.meta.hot?.on('media:changed', () => {
  for (const listen of listeners) listen();
});

/** Calls back when what's uploaded has changed, until the function it answers with is called. */
export function onMediaChange(listen: () => void) {
  listeners.add(listen);
  return () => void listeners.delete(listen);
}

export function useFileStatus(paths: readonly string[]) {
  const key = paths.join('\n');
  const [states, setStates] = useState<Record<string, FileStatus>>({});
  const [changes, setChanges] = useState(0);
  useEffect(() => onMediaChange(() => setChanges(n => n + 1)), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `changes` asks again.
  useEffect(() => {
    if (!key) return setStates({});
    let live = true;
    callModule<{ files: Record<string, State>; ready: boolean }>('media', 'status', { paths: key.split('\n') })
      .then(({ files, ready }) => {
        const shown = (state: State) => (!ready && STATUS[state].tone === 'pending' ? NOT_SET_UP : STATUS[state]);
        if (live) setStates(Object.fromEntries(Object.entries(files).map(([file, state]) => [file, shown(state)])));
      })
      .catch(() => live && setStates({}));
    return () => {
      live = false;
    };
  }, [key, changes]);
  return states;
}
