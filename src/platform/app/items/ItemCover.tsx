import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArtifactHost } from '@/platform/app/artifacts/ArtifactHost';
import { withItems } from '@/platform/app/data/manifest';
import type { ArtifactContext } from '@/platform/app/data/fileTypeModule';
import type { PrototypeInfo } from '@/platform/app/data/types';

// An item's cover on its collection card (CollectionCard's `cover`): the file its meta.json names as "cover", drawn
// live at the item's first screen width and scaled into the card, showing the top of the page. It mounts only near the
// screen and lets go well off it, so a long index keeps a screenful or two alive, and it holds still once drawn.
export function ItemCover({ item, aspect = 16 / 10 }: { item: PrototypeInfo; aspect?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [origin, setOrigin] = useState<ArtifactContext>();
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
  const viewport = item.screens[0]?.width ?? 1440;
  const height = width / aspect;
  return (
    <div ref={box} className='relative overflow-hidden bg-muted' style={{ aspectRatio: aspect }}>
      {near && origin && width > 0 && (
        <ArtifactHost
          request={{ reference: origin.item.path.split('/').at(-1)!, origin, surface: 'canvas' }}
          width={width}
          height={height}
          viewport={viewport}
          chrome='bare'
          interaction='inert'
          still
          className='h-full w-full'
        />
      )}
    </div>
  );
}
