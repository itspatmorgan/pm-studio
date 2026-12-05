import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArtifactHost } from '@/platform/app/artifacts/ArtifactHost';
import { withItems } from '@/platform/app/data/manifest';
import type { ArtifactContext } from '@/platform/app/data/fileTypeModule';
import type { PrototypeInfo } from '@/platform/app/data/types';

// An item's cover on its collection card (CollectionCard's `cover`): the file its meta.json "cover" resolves to
// (src/platform/core/cover.ts), drawn live at the item's first screen width and scaled into the card, showing the top of
// the page. It mounts only near the screen and lets go well off it, so an index keeps a screenful or two alive. It plays
// its entrance for SETTLE ms, then holds still, and plays again while the pointer is on it.
//
// Live covers are a lab choice for a small studio: at 120 prototypes they cost seconds of CPU on every visit. A studio
// that grows past a few dozen needs captured pictures instead, which wait on hosted media (AGENTS.team.md).
const SETTLE = 2500;
// A cover never draws inside an embedded page (a screen of the gallery on a canvas), which would show the gallery's own
// covers again, inside themselves.
const EMBEDDED = typeof window !== 'undefined' && window.self !== window.top;
/** Whether cards on this page draw covers: not inside an embedded page. */
export const drawsCovers = !EMBEDDED;
export function ItemCover({ item, aspect = 16 / 10 }: { item: PrototypeInfo; aspect?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [origin, setOrigin] = useState<ArtifactContext>();
  const [settled, setSettled] = useState(false);
  const [playing, setPlaying] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    const seen = new IntersectionObserver(([entry]) => entry && setNear(entry.isIntersecting), { rootMargin: '200px' });
    seen.observe(el);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!near || origin || !item.cover) return;
    let live = true;
    void withItems(item).then(proto => {
      const file = proto.artifacts.find(a => a.studioId === item.cover);
      if (live && file) setOrigin({ proto, item: file });
    });
    return () => {
      live = false;
    };
  }, [near, origin, item]);
  useEffect(() => {
    if (!origin || settled) return;
    const timer = setTimeout(() => setSettled(true), SETTLE);
    return () => clearTimeout(timer);
  }, [origin, settled]);
  const viewport = item.screens[0]?.width ?? 1440;
  const height = width / aspect;
  return (
    <div
      ref={box}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => setPlaying(false)}
      className='relative overflow-hidden bg-muted'
      style={{ aspectRatio: aspect }}
    >
      {near && origin && width > 0 && (
        <ArtifactHost
          request={{ reference: origin.item.path.split('/').at(-1)!, origin, surface: 'canvas' }}
          width={width}
          height={height}
          viewport={viewport}
          chrome='bare'
          interaction='inert'
          still={settled && !playing}
          className='h-full w-full'
        />
      )}
    </div>
  );
}
