// A prototype's file drawn live in a box: over its picture until it has drawn, then in its place. For a page that plays the
// work itself (the front page's board, a visual's page), where a card shows only the picture (ItemCover). With the hooks
// such a page needs: its box's size, whether it's near the screen, and whether there's a pointer.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArtifactHost } from '@/platform/app/artifacts/ArtifactHost';
import type { ArtifactContext } from '@/platform/app/data/fileTypeModule';
import { CoverPicture, useCoverPicture } from '@/platform/app/items/ItemCover';
import { cn } from '#studio/runtime';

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
    const observer = new IntersectionObserver(
      ([entry]) => entry && setNear(near => (release ? entry.isIntersecting : near || entry.isIntersecting)),
      {
        rootMargin: release ? '200px' : '400px',
      },
    );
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

export function LivePreview({
  origin,
  picture: pictured,
  viewport,
  search,
  label,
  width,
  height,
  interactive = false,
  still = false,
  pictureOnly = false,
}: {
  /** The file, and the prototype it's in: until both are loaded, only its picture shows. */
  origin?: ArtifactContext;
  /** The file its picture is of, by permanent ID. */
  picture?: string;
  /** The width it's laid out at, scaled to the box. */
  viewport: number;
  /** The query it opens with (EmbedProps.search). */
  search?: string;
  label: string;
  width: number;
  height: number;
  interactive?: boolean;
  /** Holds its motion, so it costs nothing while nobody is looking at it. Turning it off plays it from where it stopped. */
  still?: boolean;
  /** Show only its picture for now, so the live view can start when nothing else is moving. */
  pictureOnly?: boolean;
}) {
  // Its picture shows until the preview has drawn, or without one a quiet placeholder, and the preview fades in over it
  // once it reports it's ready (or failed, so an error shows). Either stays underneath, so the fade never passes through an
  // empty frame. The picture arrives long before the preview can, so the work shows at once and the live view takes over
  // in place.
  const picture = useCoverPicture(pictured);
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
            // Slow enough that the swap from its picture doesn't read as a change, and that one with no picture yet arrives
            // rather than appears.
            'relative h-full w-full transition-opacity duration-500 ease-out motion-reduce:transition-none',
            drawn ? 'opacity-100' : 'opacity-0',
          )}
        >
          <ArtifactHost
            request={{ reference: origin!.item.path.split('/').at(-1)!, origin: origin!, surface: 'prototypes/card' }}
            width={width}
            height={height}
            viewport={viewport}
            search={search}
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
      idle =
        'requestIdleCallback' in window
          ? requestIdleCallback(() => setDrawn(true), { timeout: 600 })
          : setTimeout(() => setDrawn(true), 120);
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
