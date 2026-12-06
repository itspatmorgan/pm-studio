// The Export dialog: what an export will write and where it goes, before anything is drawn. Opened by Download or Save to
// project (requestExport) from a project's Overview, a visual's card menu, or a version on its visual's page; Overview and
// the visual's page each mount one. It lists every file (each chosen version at each of its formats, sizes and themes)
// with its size in pixels and its name, and sets the file type, sizes and themes, remembered in this browser. The plan is
// exportPlan.ts's, the same one the drawing follows (node/export.ts), so the list is what's downloaded or saved. Saving
// marks the files that replace one already saved.
import { useMemo, useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { CloudUploadIcon, Download01Icon } from '@hugeicons/core-free-icons';
import { useManifest } from '#studio/data';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '#studio/components';
import { cn } from '#studio/runtime';
import { FORMATS } from './lib/formats.ts';
import { FILE_TYPES, planExport, type FileType, type Scale, type Theme } from './exportPlan.ts';
import { downloadVisuals, saveVisuals, useExportSettings } from './exporting.ts';
import { data, versionName } from './shared.tsx';
import type { VisualProject } from './visuals.ts';

type Request = {
  destination: 'download' | 'save';
  project: VisualProject;
  /** Version IDs. */
  versions: string[];
  /** What's exported, in a few words: "Hero v01", "3 visuals". */
  label: string;
  /** Opens the project's Exports page, from the toast once saved. */
  onView?: () => void;
};

// One request at a time, from wherever it was chosen.
let request: Request | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => (listeners.add(listener), () => listeners.delete(listener));
const setRequest = (next: Request | null) => {
  request = next;
  listeners.forEach(listener => listener());
};
/** Opens the Export dialog to download these versions, or save them to their project. */
export const requestExport = (next: Request) => setRequest(next);

// A choice toggled in or out of a list, keeping at least one.
const toggled = <T,>(list: T[], value: T) => (list.includes(value) ? (list.length > 1 ? list.filter(v => v !== value) : list) : [...list, value]);

const SEGMENT = 'h-7 rounded-md px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring';
const segment = (on: boolean) => cn(SEGMENT, on ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground');

/** One of several, as a segmented control. */
function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange(value: T): void }) {
  return (
    <div role='radiogroup' aria-label={label} className='flex w-fit gap-0.5 rounded-lg bg-muted p-0.5'>
      {options.map(option => (
        <button key={option.value} type='button' role='radio' aria-checked={option.value === value} onClick={() => onChange(option.value)} className={segment(option.value === value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Any of several, at least one, as toggles that look like the segmented control: a file for each one that's on. */
function Toggles<T extends string | number>({ label, values, options, onChange }: { label: string; values: T[]; options: { value: T; label: string }[]; onChange(values: T[]): void }) {
  return (
    <div role='group' aria-label={label} className='flex w-fit gap-0.5 rounded-lg bg-muted p-0.5'>
      {options.map(option => {
        const on = values.includes(option.value);
        return (
          <button key={option.value} type='button' aria-pressed={on} onClick={() => onChange(toggled(values, option.value))} className={segment(on)}>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className='grid gap-1.5'>
      <span className='text-sm font-medium'>{label}</span>
      {children}
      {hint && <p className='text-xs text-muted-foreground'>{hint}</p>}
    </div>
  );
}

export function ExportDialog() {
  const current = useSyncExternalStore(subscribe, () => request);
  const manifest = useManifest();
  const [settings, setSettings] = useExportSettings();
  const index = data(manifest);
  const files = useMemo(() => {
    if (!current || !index) return [];
    try {
      return planExport(index, current.versions, settings);
    } catch {
      return [];
    }
  }, [current, index, settings]);
  const close = () => setRequest(null);
  const saving = current?.destination === 'save';
  const already = new Set(saving ? current.project.saved.map(entry => entry.file) : []);
  const replacing = files.filter(file => already.has(file.name)).length;
  const count = files.length === 1 ? '1 file' : `${files.length} files`;

  const run = () => {
    if (!current) return;
    if (saving) saveVisuals(current.project, current.versions, settings, current.label, current.onView);
    else downloadVisuals(current.versions, settings, current.label);
    close();
  };

  return (
    <Dialog open={!!current} onOpenChange={open => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{saving ? `Save ${current?.label} to ${current?.project.title}` : `Download ${current?.label}`}</DialogTitle>
          <DialogDescription>
            {saving
              ? 'Drawn at each format’s exact size and kept with the project in the cloud, for everyone with access to the repository. They’re listed on its Exports page.'
              : 'Drawn at each format’s exact size and downloaded to this computer. Nothing is kept in the studio.'}
          </DialogDescription>
        </DialogHeader>
        <ul aria-label='Files' className='-mx-1 max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border'>
          {files.map(file => (
            <li key={file.name} className='grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-0.5 px-3 py-2'>
              <span className='truncate font-mono text-xs text-foreground'>{file.name}</span>
              <span className='text-xs text-muted-foreground tabular-nums'>
                {file.width}×{file.height}
              </span>
              <span className='col-span-2 truncate text-xs text-muted-foreground'>
                {[versionName(file.version), file.version.formats.length > 1 && FORMATS[file.format].label, already.has(file.name) && 'Replaces the saved file']
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </li>
          ))}
          {!files.length && <li className='px-3 py-4 text-sm text-muted-foreground'>Nothing to export.</li>}
        </ul>
        <div className='grid gap-4'>
          <Field label='File type' hint={FILE_TYPES[settings.type].note}>
            <Choice<FileType>
              label='File type'
              value={settings.type}
              options={(Object.keys(FILE_TYPES) as FileType[]).map(type => ({ value: type, label: FILE_TYPES[type].label }))}
              onChange={type => setSettings({ ...settings, type })}
            />
          </Field>
          <div className='flex flex-wrap gap-x-8 gap-y-4'>
            <Field label='Size'>
              <Toggles<Scale>
                label='Size'
                values={settings.scales}
                options={[
                  { value: 1, label: 'Exact' },
                  { value: 2, label: '2×' },
                ]}
                onChange={scales => setSettings({ ...settings, scales })}
              />
            </Field>
            <Field label='Theme'>
              <Toggles<Theme>
                label='Theme'
                values={settings.themes}
                options={[
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ]}
                onChange={themes => setSettings({ ...settings, themes })}
              />
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={close}>
            Cancel
          </Button>
          <Button disabled={!files.length} onClick={run}>
            <HugeiconsIcon icon={saving ? CloudUploadIcon : Download01Icon} data-icon='inline-start' />
            {saving ? (replacing ? `Save ${count}, replacing ${replacing}` : `Save ${count}`) : `Download ${count}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
