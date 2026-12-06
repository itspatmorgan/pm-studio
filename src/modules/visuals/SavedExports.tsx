// A project's Exports page (/visuals/<project>?show=exports, under Overview in its navigation): every file saved to the
// project (its exports.json, saved.ts), laid out as Overview is, so the two read as one project. One card per saved
// version, in the project's order: the picture once, the visual's name and version, then its files (each file type, size
// and theme it was saved at, with its weight), any of which downloads. How the files stand is said once, on the card and
// in the header, not on every file: "Changed since" when the version's drawing has changed since they were saved,
// otherwise what Media says through the platform's useFileStatus (In the cloud, Uploading, Not on this computer). The
// card's menu saves them all again from the version as it is now, reveals them, or removes them. Only in a running
// studio: saved exports aren't part of the published site.
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Alert02Icon, CloudIcon, CloudUploadIcon, Delete02Icon, Download01Icon, Folder01Icon, RefreshIcon } from '@hugeicons/core-free-icons';
import { Link, useNavigate } from '@tanstack/react-router';
import { canChangePrototype, revealInFinder, useFileStatus, useManifest, useMe, type FileStatus, type Prototype } from '#studio/data';
import { ActionMenu, ItemGrid } from '#studio/ui';
import { Button, Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { FILE_TYPES, fileSize } from './exportPlan.ts';
import { canSave, removeSaved, saveVisuals } from './exporting.ts';
import { SAVED_DIR } from './saved.ts';
import { data, projectHref, versionHref, versionName, visualName } from './shared.tsx';
import type { SavedExport, Visual, VisualProject, VisualVersion } from './visuals.ts';

/** The Exports page's link: the project's own address, showing its exports. */
export const exportsLink = (project: Pick<VisualProject, 'studioId'>) => ({ to: projectHref(project), search: { show: 'exports' } });

const when = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });

const plural = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;

type Standing = { label: string; icon: IconSvgElement; strong: boolean };

/** How a set of files stands, in one line: changed since first, then the least settled cloud state. */
function standingOf(entries: SavedExport[], statuses: Readonly<Record<string, FileStatus>>, version?: string): Standing | null {
  const changed = entries.filter(entry => entry.changed).length;
  if (changed)
    return { label: version ? `${version} changed since` : `${plural(changed, 'file')} changed since`, icon: Alert02Icon, strong: true };
  const known = entries.map(entry => statuses[entry.path]).filter(Boolean) as FileStatus[];
  const problem = known.find(status => status.tone === 'problem');
  if (problem) return { label: problem.label, icon: Alert02Icon, strong: true };
  const pending = known.find(status => status.tone === 'pending');
  if (pending) return { label: pending.label, icon: CloudUploadIcon, strong: false };
  if (known.length && known.length === entries.length) return { label: known[0]!.label, icon: CloudIcon, strong: false };
  return null;
}

function StandingMark({ standing }: { standing: Standing }) {
  return (
    // Marked by its glyph and weight rather than a colour, as the cards on Overview are.
    <span className={standing.strong ? 'inline-flex items-center gap-1 text-foreground' : 'inline-flex items-center gap-1'}>
      <HugeiconsIcon icon={standing.icon} size={12} aria-hidden />
      {standing.label}
    </span>
  );
}

type Group = { visual: Visual | null; version: VisualVersion | null; entries: SavedExport[] };

export function SavedExports({ project, visuals, proto }: { project: VisualProject; visuals: Visual[]; proto: Prototype }) {
  const me = useMe();
  const navigate = useNavigate();
  const manifest = useManifest();
  const index = data(manifest);
  const editable = import.meta.env.DEV && canChangePrototype(proto, me);
  const statuses = useFileStatus(project.saved.map(entry => entry.path));
  // One group per saved version, in the project's order and each visual's versions newest first; files whose version is
  // gone come last, together.
  const groups: Group[] = [
    ...visuals.flatMap(visual =>
      [...visual.versions].reverse().map(version => ({ visual, version, entries: project.saved.filter(entry => entry.version === version.studioId) })),
    ),
    { visual: null, version: null, entries: project.saved.filter(entry => !entry.visual) },
  ].filter(group => group.entries.length);
  const total = project.saved.reduce((sum, entry) => sum + entry.bytes, 0);
  const overall = standingOf(project.saved, statuses);

  const card = ({ visual, version, entries }: Group) => {
    const name = version ? versionName(version) : 'Removed version';
    // Files in a steady order: by format, type, theme, then size.
    const files = [...entries].sort(
      (a, b) => a.format.localeCompare(b.format) || a.type.localeCompare(b.type) || a.theme.localeCompare(b.theme) || a.scale - b.scale,
    );
    // The picture: the lightest 1× light file, else the first.
    const cover = files.find(entry => entry.scale === 1 && entry.theme === 'light') ?? files[0]!;
    const format = FORMATS[cover.format];
    const formats = new Set(files.map(entry => entry.format));
    const visualType = visual && index?.types.find(t => t.id === visual.type);
    const standing = standingOf(entries, statuses, name);
    const latest = entries.reduce((a, b) => (a.saved > b.saved ? a : b)).saved;
    const changed = entries.some(entry => entry.changed);
    // Saving again draws each file type and theme at the sizes it was saved at, from the version as it is now.
    const saveAgain = () => {
      if (!visual || !version) return;
      const runs = new Map<string, SavedExport[]>();
      for (const entry of entries) runs.set(`${entry.type} ${entry.theme}`, [...(runs.get(`${entry.type} ${entry.theme}`) ?? []), entry]);
      for (const run of runs.values())
        saveVisuals(
          project,
          [version.studioId],
          { type: run[0]!.type, themes: [run[0]!.theme], scales: [...new Set(run.map(entry => entry.scale))] },
          `${visualName(visual)} ${name}`,
        );
    };
    const title = visual ? visualName(visual) : 'Removed version';
    return (
      <div className='group/card-wrap relative h-full'>
        {/* The platform card's surface (CollectionCard), drawn here since this card holds a list of its own. */}
        <div className='flex h-full flex-col overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10'>
          <a
            href={src(cover)}
            target='_blank'
            rel='noreferrer'
            aria-label={`Open ${cover.file}`}
            className='relative block border-b border-foreground/[0.06] bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
            style={{ aspectRatio: 16 / 10 }}
          >
            <img
              src={src(cover)}
              alt=''
              loading='lazy'
              // Fitted inside a mat at the card's shape, as Overview's covers are, whatever the file's own size.
              className='absolute inset-0 m-auto h-auto max-h-[88%] w-auto max-w-[88%] rounded-[3px] shadow-[0_1px_3px_rgb(0_0_0/0.12)]'
              width={format.width}
              height={format.height}
            />
          </a>
          <div className='flex flex-1 flex-col gap-3 p-4'>
            <div className='grid gap-1 pr-6'>
              <div className='text-sm font-semibold leading-snug text-foreground'>
                {visual && version ? (
                  <Link to={versionHref(visual, version) as never} className='outline-none hover:underline focus-visible:underline'>
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </div>
              <p className='text-xs leading-relaxed text-muted-foreground tabular-nums'>
                {[version && name, visualType?.label, formats.size === 1 && `${format.width}×${format.height}`].filter(Boolean).join(' · ')}
              </p>
            </div>
            <ul aria-label={`Files saved from ${title} ${name}`} className='-mx-2'>
              {files.map(entry => (
                <li key={entry.file}>
                  <a
                    href={src(entry)}
                    download={entry.file}
                    title={`Download ${entry.file}`}
                    className='group/file flex h-7 items-center gap-2 rounded-md px-2 text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'
                  >
                    <span className='w-10 shrink-0 font-medium text-foreground'>{FILE_TYPES[entry.type].label}</span>
                    <span className='min-w-0 flex-1 truncate text-muted-foreground'>
                      {[formats.size > 1 && FORMATS[entry.format].label, entry.scale === 2 ? '2×' : 'Exact', entry.theme === 'dark' ? 'Dark' : 'Light']
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    <span className='shrink-0 text-muted-foreground tabular-nums group-hover/file:hidden group-focus-visible/file:hidden'>
                      {fileSize(entry.bytes)}
                    </span>
                    <HugeiconsIcon
                      icon={Download01Icon}
                      size={14}
                      aria-hidden
                      className='hidden shrink-0 text-foreground group-hover/file:block group-focus-visible/file:block'
                    />
                  </a>
                </li>
              ))}
            </ul>
            <div className='mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-muted-foreground'>
              {standing && <StandingMark standing={standing} />}
              <span>Saved {when(latest)}</span>
            </div>
          </div>
        </div>
        <ActionMenu
          label={`Actions for ${title} ${name}`}
          placement='card'
          triggerClassName='bg-background/85 backdrop-blur-[8px]'
          groups={[
            [
              editable &&
                canSave() &&
                visual &&
                version && {
                  label: changed ? `Save again from ${name} as it is now` : 'Save again',
                  icon: RefreshIcon,
                  onSelect: saveAgain,
                },
              import.meta.env.DEV && { label: 'Reveal in Finder', icon: Folder01Icon, onSelect: () => void revealInFinder(proto, `${SAVED_DIR}/${cover.file}`) },
            ],
            [
              editable && {
                label: entries.length === 1 ? 'Remove from project' : `Remove ${entries.length} files from project`,
                icon: Delete02Icon,
                destructive: true,
                onSelect: () => removeSaved(project, entries.map(entry => entry.file)),
              },
            ],
          ]}
        />
      </div>
    );
  };

  return (
    <main className='min-w-0 flex-1 overflow-y-auto'>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <header className='mb-8 flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Exports</h1>
            <p className='mt-0.5 text-sm leading-8 text-muted-foreground'>
              Kept with the project in the cloud, for everyone with access to the repository.
              {!canSave() && ' Saving needs Media on.'}
            </p>
          </div>
          {!!groups.length && (
            <div className='mt-1 flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted-foreground tabular-nums'>
              <span className='text-sm text-foreground'>
                {plural(project.saved.length, 'file')} · {fileSize(total)}
              </span>
              {overall && <StandingMark standing={overall} />}
            </div>
          )}
        </header>
        {!groups.length ? (
          <Empty className='border border-dashed'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={CloudIcon} />
              </EmptyMedia>
              <EmptyTitle>No saved exports yet</EmptyTitle>
              <EmptyDescription>
                Select visuals on Overview and choose Save to project. Saved files stay with the project, so they reach every
                copy of the studio; a download goes to your computer only.
              </EmptyDescription>
            </EmptyHeader>
            <Button variant='outline' onClick={() => void navigate({ to: projectHref(project) as never })}>
              Go to Overview
            </Button>
          </Empty>
        ) : (
          <ItemGrid>
            {groups.map(group => (
              <li key={group.version?.studioId ?? 'removed'}>{card(group)}</li>
            ))}
          </ItemGrid>
        )}
      </div>
    </main>
  );
}

// The dev server serves src/ at the studio's base (Vite's root is src/).
const src = (entry: SavedExport) => `${import.meta.env.BASE_URL}${entry.path.replace(/^src\//, '')}`;
