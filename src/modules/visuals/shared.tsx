// What the Visuals pages share: the manifest's index, each visual's live origin, and the live preview itself.
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArtifactHost, ContributorAvatar, CoverPicture, useCoverPicture } from '#studio/ui';
import { cn } from '#studio/runtime';
import { allPrototypes, artifactLabel, artifactLink, contribution, type PrototypeInfo, withItems, type ArtifactContext, type Manifest } from '#studio/data';
import { getSystem } from '#studio/systems';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { leadOf } from './exportPlan.ts';
import { isPrototype, projectDir } from './places.ts';
import { fileOfVersion } from './words.ts';
import type { VisualType, Visual, VisualProject, VisualVersion, VisualsContribution } from './visuals.ts';

export const data = (manifest: Manifest) => contribution<VisualsContribution>(manifest, 'visuals');
// The version that stands for a visual: its selected one, or while none is, its newest (shared with the export plan).
export { leadOf };
export const sizeOf = (visual: Visual, version: VisualVersion = leadOf(visual)) => FORMATS[version.format];
// Addresses by permanent identity, as a prototype's are: a project at /visuals/<project>, and any file of it, a version
// among them, at /visuals/<project>/artifacts/<file>. A link to a visual is a link to its current pick (its lead version),
// as its navigation row opens. Renaming or moving any of them never breaks a link.
const itemHref = (project: string, studioId: string) => `/${isPrototype(project) ? 'prototypes' : 'visuals'}/${studioId}`;
export const projectHref = (project: Pick<VisualProject, 'id' | 'studioId'>) =>
  itemHref(project.id, project.studioId) + (isPrototype(project.id) ? '/overview' : '');
export const versionHref = (visual: Visual, version: VisualVersion = leadOf(visual)) =>
  `${itemHref(visual.project, visual.projectStudioId)}/artifacts/${version.studioId}`;
// A visual's name: its folder's, as the navigation names any folder ("missed-threats" is "Missed Threats").
export const visualName = (visual: Pick<Visual, 'folder'>) => artifactLabel(visual.folder);
// A version's name: v01 for missed-threats/v01.tsx.
export const versionName = fileOfVersion;
// The prompt that asks an agent for a visual's next version, made from `from` with its direction. The Overview's Next up
// and the versions panel's direction sheet copy the same words.
export function nextPrompt(project: VisualProject, visual: Visual, from: VisualVersion, direction = from.direction ?? '') {
  const next = nextName(visual);
  const text = direction.trim();
  return `Make ${next} of "${visualName(visual)}", a visual in the project ${project.title} (${projectDir(visual.project)}/${visual.folder}/), from ${versionName(from)}${
    text ? `: ${text}` : '.'
  } Read the project's documents first, if it has any.${
    visual.live ? ` ${versionName(visual.live)} is live on ${visual.live.live}: keep it drawing what shipped, and don't put the new version to use until I say so (use-visuals, step 6).` : ''
  }`;
}

// The prompt that puts a version to use (use-visuals step 8): the agent moves its drawing to where its visual type ships
// (the design system, or an export into the site), keeps the outgoing live version drawing what shipped, and moves `live`
// to it. Put to use on the visual's page and its card on Overview copy the same words.
export function putToUsePrompt(project: VisualProject, visual: Visual, version: VisualVersion, visualType: VisualType | undefined) {
  const name = versionName(version);
  const was = visual.live && visual.live.studioId !== version.studioId ? visual.live : null;
  const where = was?.live ?? version.live;
  return [
    `Put ${name} of "${visualName(visual)}" (${projectDir(visual.project)}/${version.path}), a visual in the project ${project.title}, to use, following step 8 of the use-visuals skill.`,
    visualType && `It's a ${visualType.label.toLowerCase()}, which ships: ${visualType.ships}`,
    was
      ? `${versionName(was)} is live on ${where} now: first make sure it keeps drawing what shipped (step 6), then put ${name}'s drawing where it ships, in place of ${versionName(was)}'s, so the site shows it and ${name} draws from there too, and move \`live: '${where}'\` from ${versionName(was)} to ${name}.`
      : `No version is live yet: put ${name}'s drawing where it ${visualType ? 'ships' : 'belongs (ask me where, if nothing says)'}, and give ${name} \`live\` naming where it's in use, such as 'itspatmorgan.com/work'.`,
    `Then check ${where ?? 'the page it ships to'} in light and dark, and at phone width.`,
  ]
    .filter(Boolean)
    .join(' ');
}

// The next version's name: one past the highest, so a visual whose early versions moved elsewhere never reuses a name.
export const nextName = (visual: Visual) =>
  `v${String(Math.max(0, ...visual.versions.map(v => Number(/v(\d+)\.tsx$/.exec(v.path)?.[1] ?? 0))) + 1).padStart(2, '0')}`;

export type Owner = { name: string; github?: string; avatar?: string };

// A project's owner, for its byline. A maintained section's entry names its maintainers but carries no photo, so the
// name and photo come from an entry of the same permanent owner elsewhere in the studio.
export function ownerOf(manifest: Manifest, entry: PrototypeInfo | undefined): Owner {
  const person = entry?.ownerContributorId
    ? allPrototypes(manifest).find(p => p.contributorKey !== 'visuals' && p.ownerContributorId === entry.ownerContributorId)
    : undefined;
  return { name: person?.contributor || entry?.contributor || '', github: person?.contributorGithub, avatar: person?.contributorAvatar };
}

const formatDate = (date: string) => {
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// A project's byline: its owner's photo and first name, then the day it started, as its card on the index shows.
export function Byline({ owner, created }: { owner: Owner; created?: string | null }) {
  return (
    <>
      {owner.name && <ContributorAvatar name={owner.name} github={owner.github} avatar={owner.avatar} />}
      <span className='truncate'>{owner.name.split(' ')[0]}</span>
      {created && <span className='shrink-0'>· {formatDate(created)}</span>}
    </>
  );
}

// A project's visuals, in its order.
export const visualsOf = (index: VisualsContribution, project: VisualProject) =>
  project.visuals.flatMap(id => index.visuals.filter(v => v.id === id));

// Each visual's selected version, as the origin its preview resolves from.
export function useOrigins(manifest: Manifest, visuals: Visual[]) {
  const [origins, setOrigins] = useState<Record<string, ArtifactContext>>({});
  useEffect(() => {
    let live = true;
    const items = allPrototypes(manifest);
    for (const visual of visuals) {
      const proto = items.find(p => p.studioId === visual.projectStudioId);
      if (!proto || !visual.versions.length) continue;
      void withItems(proto).then(loaded => {
        const item = loaded.artifacts.find(a => a.studioId === leadOf(visual).studioId);
        if (live && item) setOrigins(current => ({ ...current, [visual.id]: { proto: loaded, item } }));
      });
    }
    return () => {
      live = false;
    };
  }, [manifest, visuals]);
  return origins;
}

// Each featured prototype file, by its permanent address, as the origin its preview resolves from.
export function useFileOrigins(manifest: Manifest, files: string[]) {
  const [origins, setOrigins] = useState<Record<string, ArtifactContext>>({});
  const key = files.join(',');
  useEffect(() => {
    let live = true;
    for (const file of key ? key.split(',') : []) {
      const [, , prototypeId, , fileId] = file.split('/');
      const proto = allPrototypes(manifest).find(p => p.studioId === prototypeId);
      if (!proto) continue;
      void withItems(proto).then(loaded => {
        const item = loaded.artifacts.find(a => a.studioId === fileId);
        if (live && item) setOrigins(current => ({ ...current, [file]: { proto: loaded, item } }));
      });
    }
    return () => {
      live = false;
    };
  }, [manifest, key]);
  return origins;
}

// A ref that also re-renders when its element attaches, so what measures or watches it starts whenever that happens:
// at mount, or later, inside a wrapper that draws its children after its first pass (a menu's trigger). Pass it as `ref`.
export type ElementRef<T> = ((el: T | null) => void) & { current: T | null };
function useElementRef<T extends HTMLElement>() {
  const [node, setNode] = useState<T | null>(null);
  const [ref] = useState(() => {
    const attach = ((el: T | null) => {
      attach.current = el;
      setNode(el);
    }) as ElementRef<T>;
    attach.current = null;
    return attach;
  });
  return [ref, node] as const;
}

export function useSize<T extends HTMLElement>() {
  const [ref, node] = useElementRef<T>();
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = node;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [node]);
  return [ref, size] as const;
}

// Whether an element is near the screen, so a long page mounts only the live previews someone can see. With `release`,
// it lets go again once the element is well off screen, so a long index keeps only a screenful or two alive at once.
export function useNear<T extends HTMLElement>(ref: { current: T | null }, { release = false } = {}) {
  const [near, setNear] = useState(false);
  // The element itself, read as the component renders, so the watch starts once it has attached (useSize's ref
  // re-renders when it does).
  const node = ref.current;
  useEffect(() => {
    const el = node;
    if (!el || (near && !release)) return;
    const observer = new IntersectionObserver(([entry]) => entry && setNear(near => (release ? entry.isIntersecting : near || entry.isIntersecting)), {
      rootMargin: release ? '200px' : '400px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [node, near, release]);
  return near;
}

// Whether there's a pointer that can rest on things, as a mouse does and a finger doesn't.
const HOVER = '(hover: hover)';
export const useHover = () =>
  useSyncExternalStore(
    changed => {
      const query = window.matchMedia(HOVER);
      query.addEventListener('change', changed);
      return () => query.removeEventListener('change', changed);
    },
    () => window.matchMedia(HOVER).matches,
    () => true,
  );

// A visual drawn live: one version (its lead by default) laid out at its format's width and scaled to the box.
export function Live({
  visual,
  version = leadOf(visual),
  origin,
  width,
  height,
  interactive,
  still = false,
  pictureOnly = false,
  at = version.format,
}: {
  visual: Visual;
  version?: VisualVersion;
  origin?: ArtifactContext;
  width: number;
  height: number;
  interactive?: boolean;
  // Holds the view's motion a moment after it draws, so it costs nothing while nobody is looking at it (the view
  // module's still embeds). Turning it off plays it again from where it stopped.
  still?: boolean;
  /** The format to draw it at: its first, or one of its others, which the view reads from `?format=` (useFormat). */
  at?: FormatId;
  /** Show only its picture for now, so the live view can start when nothing else is moving (the Featured peek). */
  pictureOnly?: boolean;
}) {
  // A moving visual plays to its declared still moment before it is held, so it stops on the frame that tells its story
  // rather than partway through its entrance. One without a still moment is held as soon as it settles.
  const settle = origin && width ? (version.still ?? 0) : 0;
  const [reached, setReached] = useState(false);
  useEffect(() => {
    if (!settle || reached) return;
    const timer = setTimeout(() => setReached(true), settle * 1000);
    return () => clearTimeout(timer);
  }, [settle, reached]);
  // Until the preview has drawn, its picture shows (the cover taken of this version at its own format, build.ts `covers`),
  // or without one a quiet placeholder at the visual's shape, and the preview fades in over it once it reports it's ready
  // (or failed, so an error shows). Either stays underneath, so the fade never passes through an empty frame. The picture
  // arrives long before the preview can: the front page shows the work at once and the live view takes over in place.
  const picture = useCoverPicture(at === version.format ? version.studioId : undefined);
  const frame = useRef<HTMLDivElement>(null);
  const live = Boolean(origin && width && !pictureOnly);
  const drawn = useDrawn(frame, live);
  return (
    <div ref={frame} className='relative h-full w-full'>
      {picture ? (
        <CoverPicture coverKey={picture} className='absolute inset-0 h-full w-full' />
      ) : (
        <div aria-hidden className='absolute inset-0 bg-muted' />
      )}
      {live && (
        <div
          className={cn(
            // Slow enough that the swap from its picture doesn't read as a change, and that a visual with no picture yet
            // arrives rather than appears.
            'relative h-full w-full transition-opacity duration-500 ease-out motion-reduce:transition-none',
            drawn ? 'opacity-100' : 'opacity-0',
          )}
        >
          <ArtifactHost
            request={{ reference: version.path.split('/').at(-1)!, origin: origin!, surface: 'visuals/board' }}
            width={width}
            height={height}
            viewport={FORMATS[at].width}
            search={at === version.format ? undefined : `?format=${at}`}
            chrome='bare'
            interaction={interactive ? 'interactive' : 'inert'}
            still={still && (!settle || reached)}
            label={`${visualName(visual)}, ${versionName(version)}`}
            className='h-full w-full'
          />
        </div>
      )}
    </div>
  );
}

// A prototype's file drawn live, for the board: laid out at `size` and scaled to the box, over its cover until it has drawn.
export function LiveFile({ origin, size, label, width, height, interactive, still = false, pictureOnly = false }: {
  origin?: ArtifactContext;
  size: { width: number; height: number };
  label: string;
  width: number;
  height: number;
  interactive?: boolean;
  still?: boolean;
  /** Show only its picture for now (Live's `pictureOnly`). */
  pictureOnly?: boolean;
}) {
  const picture = useCoverPicture(origin?.item.studioId);
  const frame = useRef<HTMLDivElement>(null);
  const live = Boolean(origin && width && !pictureOnly);
  const drawn = useDrawn(frame, live);
  return (
    <div ref={frame} className='relative h-full w-full'>
      {picture ? <CoverPicture coverKey={picture} className='absolute inset-0 h-full w-full' /> : <div aria-hidden className='absolute inset-0 bg-muted' />}
      {live && (
        <div className={cn('relative h-full w-full transition-opacity duration-500 ease-out motion-reduce:transition-none', drawn ? 'opacity-100' : 'opacity-0')}>
          <ArtifactHost
            request={{ reference: origin!.item.path.split('/').at(-1)!, origin: origin!, surface: 'visuals/board' }}
            width={width}
            height={height}
            viewport={size.width}
            chrome='bare'
            interaction={interactive ? 'interactive' : 'inert'}
            still={still}
            label={label}
            className='h-full w-full'
          />
        </div>
      )}
    </div>
  );
}

// Whether the live preview inside `frame` has drawn, once `live` puts one there.
function useDrawn(frame: { current: HTMLElement | null }, live: boolean) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = frame.current;
    if (!live || drawn || !el) return;
    const settled = () => Boolean(el.querySelector(SETTLED));
    // A view that reports ready often still has work to finish (its first drawing, its fonts), on the page's own thread
    // since its frame is same-origin. The fade waits for the page to be idle, so it isn't held up partway through.
    let idle: number | ReturnType<typeof setTimeout> = 0;
    const show = () => {
      if (idle) return;
      // Safari has no idle callback; a short wait stands in for it.
      idle = 'requestIdleCallback' in window ? requestIdleCallback(() => setDrawn(true), { timeout: 600 }) : setTimeout(() => setDrawn(true), 120);
    };
    const watch = new MutationObserver(() => settled() && show());
    if (settled()) show();
    else watch.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: SETTLED_ATTRIBUTES });
    return () => {
      watch.disconnect();
      if ('cancelIdleCallback' in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle);
    };
  }, [frame, live, drawn]);
  return drawn;
}

// A preview has drawn once it reports ready, or an error to show (the same signal Canvas waits on).
const SETTLED =
  '[data-preview-state="ready"], [data-preview-state="error"], [data-artifact-phase="ready"], [data-artifact-phase="error"], [role="alert"]';
const SETTLED_ATTRIBUTES = ['data-preview-state', 'data-artifact-phase', 'role'];

// A link to a Studio address (written loosely, since module routes aren't in the router's types) or a website URL.
export function Go({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href.startsWith('https://'))
    return (
      <a href={href} target='_blank' rel='noreferrer' className={className}>
        {children}
        <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} aria-hidden />
      </a>
    );
  const [to, query] = href.split('?');
  return (
    <Link to={to as never} search={(query ? Object.fromEntries(new URLSearchParams(query)) : undefined) as never} className={className}>
      {children}
      <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
    </Link>
  );
}

// The same list while its ids are the same, so effects keyed on it don't rerun on every render.
export function useStable(visuals: Visual[]) {
  const key = visuals.map(v => `${v.id}:${leadOf(v).studioId}`).join(',');
  const ref = useRef({ key, visuals });
  if (ref.current.key !== key) ref.current = { key, visuals };
  return ref.current.visuals;
}

// A project's cover on its collection card (CollectionCard's `cover`): its lead visual, whole, on a mat in a frame of
// one shape for every project. Every visual has the mat, whatever its shape, so a grid of them reads as one set. A picture of it when one has been taken of it as it is now (build.ts `covers`); otherwise drawn live,
// only near the screen, playing while the pointer is on its card. A project with no visual yet shows the frame empty.
export function Cover({ visual, origin, aspect = 16 / 10 }: { visual?: Visual; origin?: ArtifactContext; aspect?: number }) {
  const [box, { width }] = useSize<HTMLDivElement>();
  const near = useNear(box, { release: true });
  const [playing, setPlaying] = useState(false);
  const picture = useCoverPicture(visual && leadOf(visual).studioId);
  const height = width / aspect;
  const size = visual ? sizeOf(visual) : null;
  const mat = Math.round(width * 0.06);
  const scale = size ? Math.min((width - mat * 2) / size.width, (height - mat * 2) / size.height) : 0;
  const w = size ? size.width * scale : 0;
  const h = size ? size.height * scale : 0;
  return (
    <div
      ref={box}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => setPlaying(false)}
      className='flex items-center justify-center overflow-hidden'
      style={{ aspectRatio: aspect }}
    >
      {visual && width > 0 && (
        <div
          className='shrink-0 overflow-hidden rounded-sm bg-muted shadow-sm ring-1 ring-foreground/[0.06]'
          style={{ width: w, height: h }}
        >
          {picture ? (
            <CoverPicture coverKey={picture} className='h-full w-full' />
          ) : (
            near && <Live visual={visual} origin={origin} width={w} height={h} still={!playing} />
          )}
        </div>
      )}
    </div>
  );
}

// A version's status as a glyph that reads without color: in the running ○, picked ● with a check, rejected ⊘.
// The same marks wherever versions are listed: the versions panel and the film strip.
export function StatusGlyph({ status, size = 12, className }: { status: VisualVersion['status']; size?: number; className?: string }) {
  const r = 5.25;
  return (
    <svg width={size} height={size} viewBox='0 0 12 12' aria-hidden className={className}>
      {status === 'selected' ? (
        <>
          <circle cx='6' cy='6' r='6' className='fill-info-foreground' />
          <path d='M3.6 6.2 5.2 7.8 8.4 4.4' fill='none' strokeWidth='1.4' strokeLinecap='round' strokeLinejoin='round' className='stroke-background' />
        </>
      ) : (
        <>
          <circle
            cx='6'
            cy='6'
            r={r}
            fill='none'
            strokeWidth='1.5'
            className='stroke-muted-foreground/60'
          />
          {status === 'rejected' && <path d='M2.6 9.4 9.4 2.6' strokeWidth='1.5' className='stroke-muted-foreground/60' />}
        </>
      )}
    </svg>
  );
}

/** Where a visual type's instructions come from for a project: the module's skill, or the system's skill of the same name,
 * which overrides it for the system's projects (visualTypes.ts). `system` is the overriding system's label, and `link` its
 * page among the system's skills. */
export type Instructions = { file: string; system?: string; link?: ReturnType<typeof artifactLink> };

/** The systems that override a visual type, each with its skill. */
export function overridesOf(manifest: Manifest | null | undefined, visualType: VisualType): (Instructions & { key: string })[] {
  if (!manifest) return [];
  return allPrototypes(manifest).flatMap(entry => {
    const key = entry.contributorKey === 'system-content' && /^(.+):skills$/.exec(entry.id)?.[1];
    const system = key ? getSystem(key) : undefined;
    const item = system && entry.artifacts?.find(a => a.path === `${visualType.id}/SKILL.md`);
    return key && system && item
      ? [{ key, file: `${system.dir}skills/${item.path}`, system: system.label, link: artifactLink(entry, item) }]
      : [];
  });
}

/** The instructions an agent follows for a visual type in a project that uses the system `systemKey` (null for none). */
export function instructionsFor(manifest: Manifest | null | undefined, visualType: VisualType, systemKey: string | null | undefined): Instructions {
  return overridesOf(manifest, visualType).find(o => o.key === systemKey) ?? { file: visualType.file };
}
