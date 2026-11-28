// What the Visuals pages share: the manifest's index, each visual's live origin, and the live preview itself.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArtifactHost } from '#studio/ui';
import { cn } from '#studio/runtime';
import { allPrototypes, contribution, withItems, type ArtifactContext, type Manifest } from '#studio/data';
import { FORMATS } from './lib/formats.ts';
import type { Visual, VisualProject, VisualVersion, VisualsContribution } from './visuals.ts';

export const data = (manifest: Manifest) => contribution<VisualsContribution>(manifest, 'visuals');
// The version that stands for a visual: its selected one, or while none is, its newest.
export const leadOf = (visual: Visual): VisualVersion => visual.selected ?? visual.versions.at(-1)!;
export const sizeOf = (visual: Visual, version: VisualVersion = leadOf(visual)) => FORMATS[version.format];
// A project's page (/visuals/<project>), and one version's address in it (/visuals/<project>/<visual>/v01). A visual's
// address is its lead version's.
export const projectHref = (project: string) => `/visuals/${project}`;
export const versionHref = (visual: Visual, version: VisualVersion = leadOf(visual)) =>
  `/visuals/${visual.project}/${version.path.replace(/\.tsx$/, '')}`;
export const visualHref = (visual: Visual) => versionHref(visual);
// A version's name: v01 for card/v01.tsx.
export const versionName = (version: VisualVersion) => version.path.split('/').at(-1)!.replace(/\.tsx$/, '');
// A project's visuals, in its order.
export const visualsOf = (index: VisualsContribution, project: VisualProject) =>
  project.visuals.flatMap(id => index.visuals.filter(v => v.id === id));

// Each visual's selected version, as the origin its preview resolves from.
export function useOrigins(manifest: Manifest, visuals: Visual[]) {
  const [origins, setOrigins] = useState<Record<string, ArtifactContext>>({});
  useEffect(() => {
    let live = true;
    const items = allPrototypes(manifest).filter(p => p.contributorKey === 'visuals');
    for (const visual of visuals) {
      const proto = items.find(p => p.id === visual.project);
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

export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

// Whether an element is near the screen, so a long page mounts only the live previews someone can see. With `release`,
// it lets go again once the element is well off screen, so a long index keeps only a screenful or two alive at once.
export function useNear<T extends HTMLElement>(ref: React.RefObject<T | null>, { release = false } = {}) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || (near && !release)) return;
    const observer = new IntersectionObserver(([entry]) => entry && setNear(near => (release ? entry.isIntersecting : near || entry.isIntersecting)), {
      rootMargin: release ? '200px' : '400px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, near, release]);
  return near;
}

// A visual drawn live: one version (its lead by default) laid out at its format's width and scaled to the box.
export function Live({
  visual,
  version = leadOf(visual),
  origin,
  width,
  height,
  interactive,
  still = false,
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
  // Until the preview has drawn, a quiet placeholder at the visual's shape shows instead of a blank page, and the preview
  // fades in over it once it reports it's ready (or failed, so an error shows).
  const frame = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const live = Boolean(origin && width);
  useEffect(() => {
    const el = frame.current;
    if (!live || drawn || !el) return;
    const settled = () => Boolean(el.querySelector(SETTLED));
    if (settled()) return setDrawn(true);
    const watch = new MutationObserver(() => settled() && setDrawn(true));
    watch.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: SETTLED_ATTRIBUTES });
    return () => watch.disconnect();
  }, [live, drawn]);
  return (
    <div ref={frame} className='relative h-full w-full'>
      {!drawn && <div aria-hidden className='absolute inset-0 bg-muted' />}
      {live && (
        <div className={cn('relative h-full w-full transition-opacity duration-200 ease-out motion-reduce:transition-none', drawn ? 'opacity-100' : 'opacity-0')}>
          <ArtifactHost
            request={{ reference: version.path.split('/').at(-1)!, origin: origin!, surface: 'visuals/board' }}
            width={width}
            height={height}
            viewport={sizeOf(visual, version).width}
            chrome='bare'
            interaction={interactive ? 'interactive' : 'inert'}
            still={still && (!settle || reached)}
            label={`${visual.name}, ${versionName(version)}`}
            className='h-full w-full'
          />
        </div>
      )}
    </div>
  );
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
        <span aria-hidden>↗</span>
      </a>
    );
  const [to, query] = href.split('?');
  return (
    <Link to={to as never} search={(query ? Object.fromEntries(new URLSearchParams(query)) : undefined) as never} className={className}>
      {children}
      <span aria-hidden>→</span>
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

// A picture library's tile: a frame of one shape for every project, with the project's lead visual fitted inside it at its
// own shape, and its name and who made it under it. The visual is drawn only while near the screen and held still unless pointed
// at or focused, so a page of many costs about as much as a page of pictures.
export type TileItem = { key: string; visual: Visual; href: string; title: string; meta?: ReactNode };

function Tile({ item, origin, width, height }: { item: TileItem; origin?: ArtifactContext; width: number; height: number }) {
  const [box] = useSize<HTMLDivElement>();
  const near = useNear(box, { release: true });
  const [playing, setPlaying] = useState(false);
  // Fit the visual inside the frame, keeping its shape, with a mat around it when its shape differs from the frame's.
  const size = sizeOf(item.visual);
  const mat = Math.round(width * 0.06);
  const scale = Math.min((width - mat * 2) / size.width, (height - mat * 2) / size.height);
  const fits = Math.abs(size.width / size.height - width / height) < 0.08;
  const w = fits ? width : size.width * scale;
  const h = fits ? height : size.height * scale;
  return (
    <Link
      to={item.href as never}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => setPlaying(false)}
      onFocus={() => setPlaying(true)}
      onBlur={() => setPlaying(false)}
      className='group block min-w-0 outline-none'
    >
      <div
        ref={box}
        className='flex items-center justify-center overflow-hidden rounded-[10px] bg-muted/50 ring-1 ring-foreground/[0.07] transition-[box-shadow] duration-200 group-hover:ring-foreground/20 group-focus-visible:ring-2 group-focus-visible:ring-ring'
        style={{ height }}
      >
        <div
          className={cn('shrink-0 overflow-hidden bg-muted', !fits && 'rounded-[6px] shadow-sm ring-1 ring-foreground/[0.06]')}
          style={{ width: w, height: h }}
        >
          {near && <Live visual={item.visual} origin={origin} width={w} height={h} still={!playing} />}
        </div>
      </div>
      <div className='mt-3 min-w-0 px-0.5'>
        <div className='truncate text-sm leading-5 font-medium text-foreground'>{item.title}</div>
        {item.meta && <div className='mt-1.5 flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground'>{item.meta}</div>}
      </div>
    </Link>
  );
}

// Tiles in an even grid that fills `width`: every frame the same shape, so columns and rows line up whatever the visuals'
// shapes. Three across at full width, fewer as it narrows.
export function Tiles({
  items,
  origins,
  width,
  gap = 16,
  aspect = 16 / 10,
}: {
  items: TileItem[];
  origins: Record<string, ArtifactContext>;
  width: number;
  gap?: number;
  aspect?: number;
}) {
  if (!width) return null;
  const columns = width >= 720 ? 3 : width >= 440 ? 2 : 1;
  const cell = (width - gap * (columns - 1)) / columns;
  return (
    <div className='grid gap-y-10' style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: gap }}>
      {items.map(item => (
        <Tile key={item.key} item={item} origin={origins[item.visual.id]} width={cell} height={cell / aspect} />
      ))}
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
