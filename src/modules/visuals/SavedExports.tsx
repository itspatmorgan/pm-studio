// A project's Exports page (/visuals/<project>?show=exports, under Overview in its navigation): every file saved to the
// project (its exports.json, saved.ts), grouped by visual in the project's order. Each row shows the file itself, the
// version it was drawn from with its size and theme, when it was saved, and how it stands: "Changed since" when its
// version's drawing has changed, otherwise what Media says (In the cloud, Uploading), through the platform's
// useFileStatus. Its menu downloads the file, saves it again from the version as it is now, reveals it, or removes it.
// Only in a running studio: saved exports aren't part of the published site.
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  CloudIcon,
  CloudUploadIcon,
  Delete02Icon,
  Download01Icon,
  Folder01Icon,
  RefreshIcon,
} from '@hugeicons/core-free-icons';
import { Link, useNavigate } from '@tanstack/react-router';
import { canChangePrototype, revealInFinder, useFileStatus, useMe, type FileStatus, type Prototype } from '#studio/data';
import { ActionMenu } from '#studio/ui';
import { Button, Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '#studio/components';
import { cn } from '#studio/runtime';
import { canSave, removeSaved, saveVisuals } from './exporting.ts';
import { SAVED_DIR } from './saved.ts';
import { projectHref, versionHref, versionName, visualName } from './shared.tsx';
import type { SavedExport, Visual, VisualProject } from './visuals.ts';

/** The Exports page's link: the project's own address, showing its exports. */
export const exportsLink = (project: Pick<VisualProject, 'studioId'>) => ({ to: projectHref(project), search: { show: 'exports' } });

const when = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });

const STATUS_ICON = { done: CloudIcon, pending: CloudUploadIcon, problem: Alert02Icon } as const;

function State({ entry, version, status }: { entry: SavedExport; version: string; status?: FileStatus }) {
  if (entry.changed)
    return (
      <span className='inline-flex items-center gap-1 text-foreground' title={`${version} has been redrawn since this was saved. Save it again to match.`}>
        <HugeiconsIcon icon={Alert02Icon} size={13} aria-hidden />
        {version} changed since
      </span>
    );
  if (!status) return null;
  return (
    <span className={cn('inline-flex items-center gap-1', status.tone === 'problem' ? 'text-foreground' : 'text-muted-foreground')}>
      <HugeiconsIcon icon={STATUS_ICON[status.tone]} size={13} aria-hidden />
      {status.label}
    </span>
  );
}

export function SavedExports({ project, visuals, proto }: { project: VisualProject; visuals: Visual[]; proto: Prototype }) {
  const me = useMe();
  const navigate = useNavigate();
  const editable = import.meta.env.DEV && canChangePrototype(proto, me);
  const statuses = useFileStatus(project.saved.map(entry => entry.path));
  const base = import.meta.env.BASE_URL;
  // Grouped by visual in the project's order; files whose version is gone come last.
  const groups = [
    ...visuals.map(visual => ({ visual, entries: project.saved.filter(entry => entry.visual === visual.id) })),
    { visual: null, entries: project.saved.filter(entry => !entry.visual) },
  ].filter(group => group.entries.length);

  const row = (entry: SavedExport, visual: Visual | null) => {
    const version = visual?.versions.find(v => v.studioId === entry.version);
    const name = version ? versionName(version) : 'Removed version';
    // The dev server serves src/ at the studio's base (Vite's root is src/).
    const src = `${base}${entry.path.replace(/^src\//, '')}`;
    return (
      <li key={entry.file} className='group/card-wrap flex items-center gap-4 border-b border-border py-3 last:border-b-0'>
        <a href={src} target='_blank' rel='noreferrer' className='grid h-16 w-28 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted/50'>
          <img src={src} alt='' loading='lazy' className='max-h-full max-w-full object-contain' />
        </a>
        <div className='min-w-0 flex-1'>
          <p className='truncate font-mono text-xs text-foreground'>{entry.file}</p>
          <p className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground'>
            {visual && version ? (
              <Link to={versionHref(visual, version) as never} className='text-foreground underline-offset-2 hover:underline'>
                {name}
              </Link>
            ) : (
              <span>{name}</span>
            )}
            <span>{entry.scale}×</span>
            <span>{entry.theme === 'dark' ? 'Dark' : 'Light'}</span>
            <span>Saved {when(entry.saved)}</span>
          </p>
        </div>
        <div className='w-44 shrink-0 text-right text-xs'>
          <State entry={entry} version={name} status={statuses[entry.path]} />
        </div>
        <ActionMenu
          label={`Actions for ${entry.file}`}
          placement='row'
          groups={[
            [
              {
                label: 'Download',
                icon: Download01Icon,
                onSelect: () => Object.assign(document.createElement('a'), { href: src, download: entry.file }).click(),
              },
              editable &&
                canSave() &&
                version && {
                  label: entry.changed ? `Save again from ${name} as it is now` : 'Save again',
                  icon: RefreshIcon,
                  onSelect: () =>
                    saveVisuals(project, [version.studioId], { type: entry.type, scales: [entry.scale], themes: [entry.theme] }, `${visualName(visual!)} ${name}`),
                },
              import.meta.env.DEV && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => void revealInFinder(proto, `${SAVED_DIR}/${entry.file}`) },
            ],
            [editable && { label: 'Remove from project', icon: Delete02Icon, destructive: true, onSelect: () => removeSaved(project, [entry.file]) }],
          ]}
        />
      </li>
    );
  };

  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <header className='mb-8'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Exports</h1>
          <p className='mt-1 max-w-2xl text-sm leading-6 text-muted-foreground'>
            Files saved with {project.title}, kept in the cloud for everyone with access to the repository. To save more,
            select visuals on Overview and choose Save to project.
            {!canSave() && ' Saving needs Media on.'}
          </p>
        </header>
        {!groups.length ? (
          <Empty className='border border-dashed'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={CloudIcon} />
              </EmptyMedia>
              <EmptyTitle>No saved exports yet</EmptyTitle>
              <EmptyDescription>
                Saving draws a visual as PNG files and keeps them with the project, so they reach every copy of the studio. A
                download goes to your computer only.
              </EmptyDescription>
            </EmptyHeader>
            <Button variant='outline' onClick={() => void navigate({ to: projectHref(project) as never })}>
              Go to Overview
            </Button>
          </Empty>
        ) : (
          groups.map(({ visual, entries }) => (
            <section key={visual?.id ?? 'gone'} className='mb-10' aria-label={visual ? visualName(visual) : 'Removed versions'}>
              <h2 className='mb-1 text-sm font-semibold text-foreground'>{visual ? visualName(visual) : 'Removed versions'}</h2>
              <ul>{entries.map(entry => row(entry, visual))}</ul>
            </section>
          ))
        )}
      </div>
    </main>
  );
}
