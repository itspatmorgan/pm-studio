// Exporting from the app, in a running studio on your computer (the published site draws no files). Whatever is selected
// is exported: visuals on a project's Overview (each stands for the version its card shows), a visual's card, or a
// version in its visual's panel. Each export goes one of two places, chosen by the action:
// - Download: drawn and handed to the browser (the module's `download` route), one PNG or a zip, kept nowhere in the studio.
// - Save to project: drawn into the project's saved exports, which Media keeps in the cloud for everyone with access to
//   the repository, and listed on its Exports page (the `save` route). Only while Media is on, for the project's maintainers.
// Both draw at the sizes and themes chosen in Export options, remembered in this browser (useExportOptions).
import { useSyncExternalStore } from 'react';
import { callModule, isEnabled } from '#studio/data';
import { toast } from '#studio/components';
import type { Scale, Theme } from './saved.ts';
import type { VisualProject } from './visuals.ts';

export const canExport = () => import.meta.env.DEV;
/** Saving keeps exports with the project in the cloud, which is Media's. */
export const canSave = () => canExport() && isEnabled('media');

export type ExportOptions = { scales: Scale[]; themes: Theme[] };

const KEY = 'visuals:export-options';
const DEFAULT: ExportOptions = { scales: [1], themes: ['light'] };
const listeners = new Set<() => void>();
let current: ExportOptions | undefined;

function read(): ExportOptions {
  if (current) return current;
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ExportOptions | null;
    const scales = stored?.scales?.filter(s => s === 1 || s === 2) ?? [];
    const themes = stored?.themes?.filter(t => t === 'light' || t === 'dark') ?? [];
    current = scales.length && themes.length ? { scales, themes } : DEFAULT;
  } catch {
    current = DEFAULT;
  }
  return current;
}

/** The sizes and themes exports are drawn at, shared by every export control and remembered in this browser. */
export function useExportOptions() {
  const options = useSyncExternalStore(
    listen => {
      listeners.add(listen);
      return () => void listeners.delete(listen);
    },
    read,
    () => DEFAULT,
  );
  const change = (next: ExportOptions) => {
    current = { scales: [...next.scales].sort() as Scale[], themes: (['light', 'dark'] as const).filter(t => next.themes.includes(t)) };
    try {
      localStorage.setItem(KEY, JSON.stringify(current));
    } catch {}
    listeners.forEach(listen => listen());
  };
  return [options, change] as const;
}

/** The options in a few words: "1× · Light", "1× and 2× · Light and dark". */
export const optionsLabel = ({ scales, themes }: ExportOptions) =>
  `${scales.map(s => `${s}×`).join(' and ')} · ${themes.length === 2 ? 'Light and dark' : themes[0] === 'dark' ? 'Dark' : 'Light'}`;

const request = (versions: string[], options: ExportOptions) => ({
  versions,
  scales: options.scales,
  themes: options.themes,
  base: new URL(import.meta.env.BASE_URL, window.location.origin).href,
});

const files = (count: number) => `${count} ${count === 1 ? 'PNG' : 'PNGs'}`;
const failed = (error: unknown) => ({ title: error instanceof Error ? error.message : 'Couldn’t export.', type: 'error' as const });

/** Draws these versions and downloads them: one PNG, or a zip. `label` names what's exported while it runs. */
export function downloadVisuals(versions: string[], options: ExportOptions, label: string) {
  const done = callModule<{ name: string; type: string; data: string; count: number }>('visuals', 'download', request(versions, options)).then(
    answer => {
      const bytes = Uint8Array.from(atob(answer.data), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: answer.type }));
      const link = Object.assign(document.createElement('a'), { href: url, download: answer.name });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      return answer;
    },
  );
  void toast
    .promise(done, {
      loading: { title: `Drawing ${label} to download`, type: 'loading' },
      success: ({ name, count }) => ({ title: count === 1 ? `Downloaded ${name}` : `Downloaded ${files(count)} in ${name}` }),
      error: failed,
    })
    .catch(() => {});
}

/** Draws these versions into the project's saved exports. `onView` opens its Exports page from the toast. */
export function saveVisuals(project: VisualProject, versions: string[], options: ExportOptions, label: string, onView?: () => void) {
  const done = callModule<{ saved: string[] }>('visuals', 'save', { ...request(versions, options), item: project.studioId });
  void toast
    .promise(done, {
      loading: { title: `Saving ${label} to ${project.title}`, type: 'loading' },
      success: ({ saved }) => ({
        title: `Saved ${files(saved.length)} to ${project.title}`,
        ...(onView && { actionProps: { children: 'View exports', onClick: onView } }),
      }),
      error: failed,
    })
    .catch(() => {});
}

/** Removes saved exports from the project. */
export function removeSaved(project: VisualProject, names: string[]) {
  const done = callModule<{ removed: string[] }>('visuals', 'remove-saved', { item: project.studioId, files: names });
  void toast
    .promise(done, {
      loading: { title: `Removing ${files(names.length)}`, type: 'loading' },
      success: ({ removed }) => ({ title: `Removed ${files(removed.length)} from ${project.title}` }),
      error: failed,
    })
    .catch(() => {});
}
