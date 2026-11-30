import { useLayoutEffect, useRef, useState } from 'react';
import type { LoadedScreen } from './load';
import { ScreenFrame } from './ScreenFrame';

// A screen opened on its own: the page, live and usable, at its width, scaled down to fit when the pane is narrower.
export default function ScreenPage({ item, screen }: LoadedScreen) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setBox({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  if (!screen)
    return (
      <p role='alert' className='p-8 text-sm text-muted-foreground'>
        This screen needs an address and a width. Open its source to fix it.
      </p>
    );
  const width = box ? Math.min(box.width - 48, screen.width) : 0;
  return (
    <div className='flex h-full min-h-0 w-full min-w-0 flex-col bg-muted/50'>
      <p className='flex shrink-0 items-center gap-2 px-6 pt-3 pb-2.5 font-mono text-xs text-muted-foreground'>
        <a className='truncate hover:text-foreground' href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${screen.address}`}>
          {screen.address}
        </a>
        <span>·</span>
        <span className='tabular-nums'>{screen.width}px</span>
      </p>
      <div ref={ref} className='relative min-h-0 w-full flex-1 overflow-hidden'>
        {box && width > 0 && (
          <div className='absolute top-0 overflow-hidden rounded-lg bg-background shadow-lg ring-1 ring-foreground/10' style={{ left: (box.width - width) / 2 }}>
            <ScreenFrame screen={screen} width={width} height={box.height - 24} interactive title={item.path} />
          </div>
        )}
      </div>
    </div>
  );
}
