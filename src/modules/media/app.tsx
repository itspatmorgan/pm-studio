// Media in the app: no page of its own, only the cloud marks other pages show beside hosted files (ModuleApp.useFileStatus).
// Local only: the published site has no gateway to ask and never shows them.
import { useEffect, useState } from 'react';
import { CloudIcon } from '@hugeicons/core-free-icons';
import { callModule, type FileStatus } from '#studio/data';
import type { ModuleApp } from '#studio/ui';

type State = 'uploaded' | 'on the shelf' | 'not uploaded' | 'missing here' | 'changed here';

const STATUS: Record<State, FileStatus> = {
  uploaded: { label: 'In the cloud', tone: 'done' },
  'not uploaded': { label: 'Uploading', tone: 'pending' },
  'changed here': { label: 'Uploading changes', tone: 'pending' },
  'on the shelf': { label: 'In the cloud', tone: 'done' },
  'missing here': { label: 'Not on this computer', tone: 'problem' },
};

// The dev server says when an upload or a deletion changed a manifest (vite.ts), so the marks follow without asking again
// on a timer.
const listeners = new Set<() => void>();
import.meta.hot?.on('media:changed', () => listeners.forEach(listen => listen()));

function useFileStatus(paths: readonly string[]) {
  const key = paths.join('\n');
  const [states, setStates] = useState<Record<string, FileStatus>>({});
  const [changes, setChanges] = useState(0);
  useEffect(() => {
    const listen = () => setChanges(n => n + 1);
    listeners.add(listen);
    return () => void listeners.delete(listen);
  }, []);
  useEffect(() => {
    if (!key) return setStates({});
    let live = true;
    callModule<{ files: Record<string, State> }>('media', 'status', { paths: key.split('\n') })
      .then(({ files }) => live && setStates(Object.fromEntries(Object.entries(files).map(([file, state]) => [file, STATUS[state]]))))
      .catch(() => live && setStates({}));
    return () => {
      live = false;
    };
  }, [key, changes]);
  return states;
}

export default {
  localOnly: true,
  icon: CloudIcon,
  rail: 'none',
  order: 90,
  useFileStatus,
} satisfies ModuleApp;
