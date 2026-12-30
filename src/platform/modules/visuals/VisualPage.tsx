// A visual's page, at any of its versions' addresses, inside its prototype's viewer. It shows the visual in two layers:
//
// - The header names the visual and the version showing, which opens the list of versions (StageVersions, the same on every
//   stage), and holds what can be done with that version.
// - The stage plays the version at its true shape, with its playback bar under it when it plays in steps (Playback.tsx), or
//   two versions side by side.
//
// ← and → go to a newer and an older version. Making one current saves to the versions' own files through the module's route
// (server.ts) and shows at once.
//
// Performance: only the stage plays. A thumbnail in the list is a picture, drawn once the list is open and it's in sight, and
// one of a moving version plays while it's pointed at.
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CanvasIcon,
  CloudIcon,
  CloudSavingDone01Icon,
  CloudUploadIcon,
  Download01Icon,
  Globe02Icon,
  LayoutTwoColumnIcon,
  Link01Icon,
} from '@hugeicons/core-free-icons';
import type { Artifact, Prototype } from '#studio/data';
import { artifactLabel, callModule, canChangePrototype, useManifest, useMe, usePointing } from '#studio/data';
import { cn } from '#studio/runtime';
import { StageHeader, StageTip, StageVersions, stageChoice, stageControl, useNear, useSize } from '#studio/ui';
import { Button, toast } from '#studio/components';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { Live, data, putToUsePrompt, skillLink, versionHref, versionName, visualName } from './shared.tsx';
import { PlaybackBar, usePlayback } from './Playback.tsx';
import type { Playback } from './lib/playback.ts';
import { addVersionToCanvas, canvasesOf } from './canvas.ts';
import { canExport, canSave } from './exporting.ts';
import { ExportDialog, requestExport } from './ExportDialog.tsx';
import { exportsLink } from './SavedExports.tsx';
import { prototypeDir } from './places.ts';
import { typesFor, type Visual, type VisualPrototype, type VisualType, type VisualVersion } from './visuals.ts';

// One version drawn to fit a box at its true shape. Thumbnails take no input, and a moving one plays while it's pointed at; the stage is
// `interactive`, so the visual can be hovered, played and picked apart with an element selector to point an agent at one part of it.
function Fitted({
  visual,
  version,
  proto,
  box,
  still,
  interactive = false,
  at = version.format,
  className,
}: {
  visual: Visual;
  version: VisualVersion;
  proto: Prototype;
  box: { width: number; height: number };
  still: boolean;
  interactive?: boolean;
  /** The format it's drawn at: its first, or one of its others (useFormat), asked for in the view's address. */
  at?: FormatId;
  className?: string;
}) {
  const format = FORMATS[at];
  const scale = Math.min(box.width / format.width, box.height / format.height);
  const item = proto.artifacts.find(a => a.studioId === version.studioId);
  const width = Math.max(0, format.width * scale);
  const height = Math.max(0, format.height * scale);
  // Resting on it plays it. Passing over it doesn't start anything.
  const [pointed, setPointed] = useState(false);
  const rest = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const plays = still && version.still !== undefined;
  return (
    <div
      onPointerEnter={plays ? () => (rest.current = window.setTimeout(setPointed, 200, true)) : undefined}
      onPointerLeave={plays ? () => (window.clearTimeout(rest.current), setPointed(false)) : undefined}
      className={cn('shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/[0.07]', className)}
      style={{ width, height }}
    >
      {item && width > 0 && (
        <Live
          visual={visual}
          version={version}
          origin={{ proto, item }}
          width={width}
          height={height}
          still={still && !pointed}
          interactive={interactive}
          at={at}
        />
      )}
    </div>
  );
}

// A version on the stage, which tells the page about its playback.
function Staged({
  onPlayback,
  ...fitted
}: Omit<ComponentProps<typeof Fitted>, 'still' | 'interactive'> & {
  onPlayback: (id: string, playback: Playback | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const id = fitted.version.studioId;
  const playback = usePlayback(box, `${id} ${fitted.at}`);
  useEffect(() => onPlayback(id, playback), [onPlayback, id, playback]);
  useEffect(() => () => onPlayback(id, null), [onPlayback, id]);
  return (
    <div ref={box}>
      <Fitted {...fitted} still={false} interactive />
    </div>
  );
}

export function VisualPage({ proto, item }: { proto: Prototype; item: Artifact }) {
  const index = data(useManifest());
  const prototype = index?.prototypes.find(p => p.studioId === proto.studioId);
  const visual = index?.visuals.find(
    v => v.prototypeStudioId === proto.studioId && v.versions.some(version => version.path === item.path),
  );
  if (!prototype || !visual) return null;
  return <VisualDetail key={visual.id} prototype={prototype} visual={visual} item={item} proto={proto} />;
}

// ─── A visual ─────────────────────────────────────────────────────────────────────────────────────────────────────────

// A version in the list, small enough to tell it from the others, and as tall as its shape makes it.
const THUMB = { width: 80, height: 56 };
function Thumbnail({ visual, version, proto }: { visual: Visual; version: VisualVersion; proto: Prototype }) {
  const [box] = useSize<HTMLSpanElement>();
  const near = useNear(box);
  const { width, height } = FORMATS[version.format];
  return (
    <span
      ref={box}
      className='mt-0.5 flex shrink-0 justify-center'
      style={{ width: THUMB.width, height: Math.min(THUMB.height, (THUMB.width * height) / width) }}
    >
      {near && <Fitted visual={visual} version={version} proto={proto} box={THUMB} still className='rounded-sm' />}
    </span>
  );
}

// A version saved to the cloud: a cloud, or an alert once it has been redrawn since.
function SavedGlyph({ prototype, version }: { prototype: VisualPrototype; version: VisualVersion }) {
  const saved = prototype.saved.filter(entry => entry.version === version.studioId);
  if (!saved.length) return null;
  const changed = saved.some(entry => entry.changed);
  const label = changed ? 'Changed since it was saved to the cloud' : 'Saved to the cloud';
  return (
    <span role='img' aria-label={label} title={label} className={changed ? 'text-foreground' : undefined}>
      <HugeiconsIcon icon={changed ? Alert02Icon : CloudIcon} size={12} />
    </span>
  );
}

// Where the visual is in use, and the next step for the version showing. The live version (its defineVisual `live`) is what the
// design system and the site draw now; the current one can be ahead of it while something new is explored. On the live
// version: a Live mark naming where. On any other: a link to the live one. An earlier version can be made current, and the
// current one can be put to use, which copies the job for your agent (putToUsePrompt), since moving a drawing into the system
// is code.
function InUse({
  prototype,
  visual,
  version,
  visualType,
  onMakeCurrent,
}: {
  prototype: VisualPrototype;
  visual: Visual;
  version: VisualVersion;
  visualType?: VisualType;
  /** Left out for someone who can't change the visual. */
  onMakeCurrent?: () => void;
}) {
  const navigate = useNavigate();
  const live = visual.live;
  const name = versionName(version);
  const current = version.studioId === visual.current.studioId;
  const makeCurrent = !current && onMakeCurrent && (
    <Button variant='secondary' size='sm' className='mr-1' onClick={onMakeCurrent}>
      Make current
    </Button>
  );
  if (live?.studioId === version.studioId)
    return (
      <>
        <StageTip label={`${name} is what ${live.live} shows now`}>
          <span className='mr-1 inline-flex h-7 max-w-[20rem] items-center gap-1.5 rounded-md px-2 text-xs text-foreground'>
            <HugeiconsIcon icon={Globe02Icon} size={13} className='shrink-0' />
            <span className='font-medium'>Live</span>
            <span className='truncate text-muted-foreground max-sm:hidden'>on {live.live}</span>
          </span>
        </StageTip>
        {makeCurrent}
      </>
    );
  return (
    <>
      {live && (
        <StageTip label={`Open ${versionName(live)}, what ${live.live} shows now`}>
          <button
            type='button'
            onClick={() => void navigate({ to: versionHref(visual, live) as never })}
            className='mr-1 inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
          >
            <HugeiconsIcon icon={Globe02Icon} size={13} className='shrink-0' />
            <span>
              {versionName(live)}
              <span className='max-sm:sr-only'> is live</span>
            </span>
          </button>
        </StageTip>
      )}
      {makeCurrent}
      {current && onMakeCurrent && (
        <StageTip
          label={
            live
              ? `Replace ${versionName(live)} on ${live.live} with ${name}`
              : visualType
                ? `Put ${name} where a ${visualType.label.toLowerCase()} ships`
                : `Put ${name} where it’s for`
          }
        >
          <Button
            size='sm'
            className='mr-1'
            onClick={() =>
              void navigator.clipboard
                .writeText(putToUsePrompt(prototype, visual, version, visualType))
                .then(() => toast.add({ title: `Prompt copied. Your agent puts ${name} to use.` }))
            }
          >
            Put to use
          </Button>
        </StageTip>
      )}
    </>
  );
}

/** Saves the version on the stage to the cloud, and says where it stands there: not saved (a plain cloud), saved and up
 * to date (a cloud with a tick), or changed since it was saved (a dot: its drawing differs from the saved images', as
 * when it was edited in place rather than as a new version, and saving again brings them up to date). The same
 * fingerprint marks the file "changed since" on the Exports page, so the two always agree. */
function SaveToCloud({
  prototype,
  version,
  onSave,
}: {
  prototype: VisualPrototype;
  version: VisualVersion;
  onSave: () => void;
}) {
  const saved = prototype.saved.filter(entry => entry.version === version.studioId);
  const changed = saved.some(entry => entry.changed);
  const last = saved
    .map(entry => entry.saved)
    .sort()
    .at(-1);
  const name = versionName(version);
  const label = !saved.length
    ? `Save ${name} to cloud`
    : changed
      ? `${name} changed since it was saved · Save again`
      : `Saved to cloud · ${new Date(last!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  return (
    <StageTip label={label}>
      <Button variant='ghost' size='icon-sm' aria-label={label} className='relative' onClick={onSave}>
        <HugeiconsIcon icon={saved.length && !changed ? CloudSavingDone01Icon : CloudUploadIcon} />
        {changed && <span aria-hidden className='absolute top-1 right-1 size-1.5 rounded-full bg-foreground' />}
      </Button>
    </StageTip>
  );
}

function VisualDetail({
  prototype,
  visual,
  item,
  proto,
}: {
  prototype: VisualPrototype;
  visual: Visual;
  item: Artifact;
  proto: Prototype;
}) {
  const manifest = useManifest();
  const index = data(manifest)!;
  const me = useMe();
  const navigate = useNavigate();
  // Making a version current shows at once: it's applied here while it's written, and dropped once the manifest says the same.
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => setChosen(null), [visual]);
  const { versions } = visual;
  const shownVisual = { ...visual, current: versions.find(v => v.studioId === chosen) ?? visual.current };
  const makeCurrent = (studioId: string) => {
    setChosen(studioId);
    void callModule('visuals', 'make-current', { item: proto.studioId, version: studioId }).catch(error => {
      setChosen(null);
      toast.add({ title: `Couldn't save: ${(error as Error).message}` });
    });
  };
  const showing = versions.find(v => v.path === item.path)!;
  const [comparedId, setComparedId] = useState<string | null>(null);
  const [stage, size] = useSize<HTMLDivElement>();
  const [playbacks, setPlaybacks] = useState<Record<string, Playback | null>>({});
  const onPlayback = useCallback(
    (id: string, playback: Playback | null) =>
      setPlaybacks(was => (was[id] === playback ? was : { ...was, [id]: playback })),
    [],
  );
  const compared = versions.find(v => v.studioId === comparedId && v !== showing);
  const editable = import.meta.env.DEV && canChangePrototype(proto, me);
  // The format the stage draws at, kept in the page's address (?format=) so a link opens on it and stepping between
  // versions keeps it. A version without that format is drawn at its first.
  const asked = new URLSearchParams(useRouterState({ select: state => state.location.searchStr })).get(
    'format',
  ) as FormatId | null;
  const atFor = (version: VisualVersion) => (asked && version.formats.includes(asked) ? asked : version.format);
  const open = (version: VisualVersion) =>
    void navigate({ to: versionHref(visual, version) as never, search: (asked ? { format: asked } : {}) as never });
  const showFormat = (format: FormatId) =>
    void navigate({
      to: versionHref(visual, showing) as never,
      search: (format === showing.format ? {} : { format }) as never,
      replace: true,
    });
  // Stepping follows the list, newest first, so → goes to an older version and ← to a newer one. It stops at either end rather
  // than wrapping, so reaching the newest or the oldest says you've been through them all.
  const stops = [...versions].reverse();
  const at = stops.indexOf(showing);
  const newest = at <= 0;
  const oldest = at === stops.length - 1;
  const step = (by: number) => {
    const next = stops[at + by];
    if (next) open(next);
  };
  // Not while something is being typed, or a menu has the keys.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, [contenteditable], [role=menu]')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      // The list of versions closes itself first.
      else if (event.key === 'Escape' && !target.closest('[data-stage-versions]')) setComparedId(null);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const visualType = typesFor(index.types, proto.system).find(f => f.id === visual.type);
  usePointing(() => ({
    file: `${prototypeDir(prototype.id)}/${showing.path}`,
    type: 'visual',
    version: versionName(showing),
    format: atFor(showing),
    ...(compared && {
      comparedWith: { version: versionName(compared), file: `${prototypeDir(prototype.id)}/${compared.path}` },
    }),
  }));
  const listed = versions.map(version => ({
    id: version.studioId,
    name: versionName(version),
    note: version.note,
    current: version.studioId === shownVisual.current.studioId,
    live: version.live,
    version,
  }));
  const exportVersion = (version: VisualVersion, destination: 'download' | 'save') =>
    requestExport({
      destination,
      prototype,
      versions: [version.studioId],
      label: `${visualName(visual)} ${versionName(version)}`,
      onView: () => void navigate(exportsLink(prototype, visual) as never),
    });
  const canvases = canvasesOf(proto);
  const addTo = (version: VisualVersion, canvas?: Artifact) =>
    void addVersionToCanvas(manifest, proto, visual, version, canvas);
  // What a version's menu offers in the list: looking at it beside the one showing, and taking it somewhere.
  const actionsFor = ({ version }: { version: VisualVersion }, close: () => void) => [
    [
      version !== showing && {
        label: `Compare with ${versionName(showing)}`,
        icon: LayoutTwoColumnIcon,
        onSelect: () => {
          setComparedId(version.studioId);
          close();
        },
      },
    ],
    [
      canExport() && {
        label: 'Download',
        icon: Download01Icon,
        onSelect: () => exportVersion(version, 'download'),
      },
      canExport() &&
        canSave() &&
        editable && {
          label: 'Save to cloud',
          icon: CloudUploadIcon,
          onSelect: () => exportVersion(version, 'save'),
        },
      editable &&
        canvases && {
          label: 'Add to canvas',
          icon: CanvasIcon,
          onSelect: () => addTo(version),
          choices: canvases.length
            ? [
                ...canvases.map(canvas => ({
                  label: artifactLabel(canvas.path),
                  onSelect: () => addTo(version, canvas),
                })),
                { label: 'New canvas', onSelect: () => addTo(version) },
              ]
            : undefined,
        },
      {
        label: 'Copy link',
        icon: Link01Icon,
        onSelect: () =>
          void navigator.clipboard
            .writeText(
              new URL(
                import.meta.env.BASE_URL.replace(/\/$/, '') + versionHref(visual, version),
                window.location.origin,
              ).href,
            )
            .then(() => toast.add({ title: 'Link copied' })),
      },
    ],
  ];
  const comparing = Boolean(compared);
  const shown = compared ? [compared, showing] : [showing];
  // Room for the ← → buttons beside the visual.
  const padX = stops.length > 1 ? 52 : 24;
  const padY = 28;
  // Room under the visual for its playback bar, so they never overlap. Always kept, so a visual
  // doesn't change size when its playback arrives. On a narrow stage the caption takes a line of its own above them.
  const narrow = size.width < 640;
  const pillRoom = comparing ? 0 : narrow ? 48 : 28;
  const playback = playbacks[showing.studioId];
  const gap = 24;
  const cell = {
    width: (size.width - padX * 2 - gap * (shown.length - 1)) / shown.length,
    height: size.height - padY * 2 - (comparing ? 24 + 36 : 0) - pillRoom,
  };
  // The strip under the visual is as wide as it is, or wide enough to read.
  const shape = FORMATS[atFor(showing)];
  const strip = Math.min(
    size.width - 40,
    Math.max(640, shape.width * Math.min(cell.width / shape.width, cell.height / shape.height)),
  );
  return (
    // The stage fills the window, immersive too, and its header sits beside the studio's floating bar rather than below
    // it (--studio-bar-inset, the bar's right edge; App.tsx, ImmersiveBar.tsx), as a canvas's menu does.
    <main data-full-bleed='' className='flex min-h-0 min-w-0 flex-1 flex-col'>
      {canExport() && <ExportDialog />}
      <StageHeader
        title={visualName(visual)}
        about={
          <>
            {/* Its visual type, a link to what that type is, then its size: each format's in the same cell, only the one shown
              visible, so the formats beside it hold still. */}
            {visualType && (
              <Link {...skillLink(manifest, visualType)!} className='truncate hover:text-foreground hover:underline'>
                {visualType.label}
              </Link>
            )}
            <div className='grid shrink-0'>
              {showing.formats.map(id => (
                <p
                  key={id}
                  aria-hidden={id !== atFor(showing) || undefined}
                  className={`col-start-1 row-start-1 truncate ${id === atFor(showing) ? '' : 'invisible'}`}
                >
                  {visualType && <>&nbsp;·&nbsp;</>}
                  {FORMATS[id].width}×{FORMATS[id].height}
                </p>
              ))}
            </div>
          </>
        }
        beside={
          <div className='flex min-w-0 items-center gap-2'>
            <StageVersions
              versions={listed}
              showing={listed.find(({ version }) => version === showing)!}
              onShow={({ version }) => open(version)}
              onMakeCurrent={editable ? ({ id }) => makeCurrent(id) : undefined}
              picture={({ version }) => <Thumbnail visual={visual} version={version} proto={proto} />}
              mark={({ version }) => <SavedGlyph prototype={prototype} version={version} />}
              actions={actionsFor}
            />
            {showing.formats.length > 1 && (
              // The same version at each format it ships at. The first is where it's composed.
              <div role='group' aria-label='Formats' className='flex shrink-0 items-center gap-1'>
                {showing.formats.map(id => {
                  const on = id === atFor(showing);
                  return (
                    <StageTip key={id} label={`${FORMATS[id].label}, ${FORMATS[id].width}×${FORMATS[id].height}`}>
                      <button
                        type='button'
                        aria-pressed={on}
                        onClick={() => showFormat(id)}
                        className={stageChoice(on)}
                      >
                        {FORMATS[id].label}
                      </button>
                    </StageTip>
                  );
                })}
              </div>
            )}
          </div>
        }
      >
        <InUse
          prototype={prototype}
          visual={shownVisual}
          version={showing}
          visualType={visualType}
          onMakeCurrent={editable ? () => makeCurrent(showing.studioId) : undefined}
        />
        {canExport() && (
          // The version on the stage at each of its formats, downloaded (ExportDialog.tsx).
          <StageTip label={`Download ${versionName(showing)}`}>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Download ${versionName(showing)}`}
              onClick={() => exportVersion(showing, 'download')}
            >
              <HugeiconsIcon icon={Download01Icon} />
            </Button>
          </StageTip>
        )}
        {canExport() && canSave() && editable && (
          <SaveToCloud prototype={prototype} version={showing} onSave={() => exportVersion(showing, 'save')} />
        )}
      </StageHeader>
      <div
        ref={stage}
        className='relative flex min-h-[280px] flex-1 items-center justify-center'
        style={{ gap, paddingBottom: pillRoom }}
      >
        {cell.width > 0 &&
          cell.height > 0 &&
          shown.map(version => (
            <figure key={version.studioId} className='flex flex-col items-center gap-2'>
              {comparing && (
                <figcaption className='flex h-6 items-center gap-1 text-xs font-medium text-foreground tabular-nums'>
                  {versionName(version)}
                  {version === compared && (
                    <StageTip label='Stop comparing' keys='Esc'>
                      <button
                        type='button'
                        aria-label='Stop comparing'
                        onClick={() => setComparedId(null)}
                        className={cn(stageControl, 'size-5')}
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={12} />
                      </button>
                    </StageTip>
                  )}
                </figcaption>
              )}
              <Staged
                visual={visual}
                version={version}
                proto={proto}
                box={cell}
                at={atFor(version)}
                onPlayback={onPlayback}
              />
              {comparing && (
                <div className='h-7' style={{ width: cell.width }}>
                  {playbacks[version.studioId] && (
                    <PlaybackBar playback={playbacks[version.studioId]!} keys={version === showing} />
                  )}
                </div>
              )}
            </figure>
          ))}
        {!comparing && playback && (
          <div className='absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2' style={{ width: strip }}>
            <PlaybackBar playback={playback} wrap={narrow} className='flex-1' />
          </div>
        )}
        {stops.length > 1 && !comparing && (
          <>
            <StageTip label='Newer version' keys='←'>
              <Button
                variant='ghost'
                size='icon'
                aria-label='Newer version'
                disabled={newest}
                onClick={() => step(-1)}
                className='absolute top-1/2 left-2 -translate-y-1/2 rounded-full text-muted-foreground'
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} />
              </Button>
            </StageTip>
            <StageTip label='Older version' keys='→'>
              <Button
                variant='ghost'
                size='icon'
                aria-label='Older version'
                disabled={oldest}
                onClick={() => step(1)}
                className='absolute top-1/2 right-2 -translate-y-1/2 rounded-full text-muted-foreground'
              >
                <HugeiconsIcon icon={ArrowRight01Icon} />
              </Button>
            </StageTip>
          </>
        )}
      </div>
    </main>
  );
}
