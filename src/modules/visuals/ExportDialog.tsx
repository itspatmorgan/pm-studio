// The Export dialog: what an export will write, before anything is drawn. It lists every file (each visual's pick, or the
// version asked for, at each of its formats) with its size in pixels and its name, and lets you choose the file type,
// the scale and the theme. The plan is exportPlan.ts's, the same one the drawing follows (node/export.ts), so the list
// is what lands in exports/. The choices are remembered on this computer. Opened with `requestExport` from a project's
// Overview, a visual's card menu or a version's menu; ProjectOverview.tsx and VisualPage.tsx each mount one.
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useManifest, type Prototype } from '#studio/data';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { FILE_TYPES, planExport, type ExportSettings, type FileType } from './exportPlan.ts';
import { exportVisuals } from './exporting.ts';
import { data, visualName, versionName } from './shared.tsx';

type Request = { proto: Prototype; what: string[]; label: string };

// One request at a time, from wherever Export was chosen.
let request: Request | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => (listeners.add(listener), () => listeners.delete(listener));
const setRequest = (next: Request | null) => {
  request = next;
  listeners.forEach(listener => listener());
};
/** Opens the Export dialog for `what` (a project's ID, a visual's <project>/<folder> or a version's ID). */
export const requestExport = (proto: Prototype, what: string[], label: string) => setRequest({ proto, what, label });

const SAVED = 'visuals-export';
function saved(): Pick<ExportSettings, 'type' | 'scale'> {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED) ?? '{}') as Partial<ExportSettings>;
    return { type: value.type && value.type in FILE_TYPES ? value.type : 'webp', scale: value.scale === 2 ? 2 : 1 };
  } catch {
    return { type: 'webp', scale: 1 };
  }
}

function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(value: T): void;
}) {
  return (
    <div className='grid gap-1.5'>
      <span id={`export-${label}`} className='text-sm font-medium'>
        {label}
      </span>
      <div role='radiogroup' aria-labelledby={`export-${label}`} className='flex w-fit gap-0.5 rounded-lg bg-muted p-0.5'>
        {options.map(option => (
          <button
            key={option.value}
            type='button'
            role='radio'
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className={`h-7 rounded-md px-3 text-xs font-medium transition-colors ${
              option.value === value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ExportDialog() {
  const current = useSyncExternalStore(subscribe, () => request);
  const manifest = useManifest();
  const [settings, setSettings] = useState<ExportSettings>(() => ({ ...saved(), dark: false }));
  // Each time it opens, the theme you're looking at.
  useEffect(() => {
    if (current) setSettings(s => ({ ...s, dark: document.documentElement.classList.contains('dark') }));
  }, [current]);
  const change = (next: Partial<ExportSettings>) =>
    setSettings(s => {
      const value = { ...s, ...next };
      try {
        localStorage.setItem(SAVED, JSON.stringify({ type: value.type, scale: value.scale }));
      } catch {
        // Not remembered, then.
      }
      return value;
    });
  const index = data(manifest);
  const plan = useMemo(() => {
    if (!current || !index) return null;
    try {
      return planExport(index, current.what, settings);
    } catch {
      return null;
    }
  }, [current, index, settings]);
  const files = plan?.files ?? [];
  const close = () => setRequest(null);

  return (
    <Dialog open={!!current} onOpenChange={open => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export {current?.label}</DialogTitle>
          <DialogDescription>
            Each file is drawn at its format’s exact size and saved to this project’s exports folder, ready for the web.
          </DialogDescription>
        </DialogHeader>
        <ul aria-label='Files' className='-mx-1 max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border'>
          {files.map(file => (
            <li key={file.name} className='grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-0.5 px-3 py-2'>
              <span className='truncate text-sm text-foreground'>
                {visualName(file.visual)}
                {file.visual.selected?.studioId !== file.version.studioId && (
                  <span className='text-muted-foreground'> · {versionName(file.version)}</span>
                )}
              </span>
              <span className='text-xs text-muted-foreground tabular-nums'>
                {FORMATS[file.format].label} · {file.width}×{file.height}
              </span>
              <span className='col-span-2 truncate font-mono text-[11px] text-muted-foreground'>{file.name}</span>
            </li>
          ))}
          {!files.length && <li className='px-3 py-4 text-sm text-muted-foreground'>Nothing to export: no pick yet.</li>}
        </ul>
        {!!plan?.skipped.length && (
          <p className='-mt-2 text-xs text-muted-foreground'>
            {plan.skipped.length === 1 ? 'One visual has' : `${plan.skipped.length} visuals have`} no pick yet, so{' '}
            {plan.skipped.length === 1 ? 'it isn’t' : 'they aren’t'} included.
          </p>
        )}
        <div className='grid gap-4'>
          <div className='grid gap-1.5'>
            <Choice<FileType>
              label='File type'
              value={settings.type}
              options={(Object.keys(FILE_TYPES) as FileType[]).map(type => ({ value: type, label: FILE_TYPES[type].label }))}
              onChange={type => change({ type })}
            />
            <p className='text-xs text-muted-foreground'>{FILE_TYPES[settings.type].note}</p>
          </div>
          <div className='flex flex-wrap gap-x-8 gap-y-4'>
            <Choice<1 | 2>
              label='Size'
              value={settings.scale}
              options={[
                { value: 1, label: 'Exact' },
                { value: 2, label: '2x' },
              ]}
              onChange={scale => change({ scale })}
            />
            <Choice<'light' | 'dark'>
              label='Theme'
              value={settings.dark ? 'dark' : 'light'}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
              onChange={theme => change({ dark: theme === 'dark' })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={close}>
            Cancel
          </Button>
          <Button
            disabled={!files.length}
            onClick={() => {
              if (current) exportVisuals(current.proto, current.what, current.label, settings);
              close();
            }}
          >
            Export {files.length === 1 ? 'file' : `${files.length} files`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
