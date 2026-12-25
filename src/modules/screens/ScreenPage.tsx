import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { screenAddress } from './screen.ts';
import type { LoadedScreen } from './load';
import { ScreenFrame } from './ScreenFrame';

const INSET = 8;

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
  const width = box ? Math.min(box.width - 6 * INSET, screen.width) : 0;
  return (
    // It fills the window under the floating bar, and its address sits beside the bar, in the bar's own row
    // (--studio-bar-room and --studio-bar-inset; App.tsx, ImmersiveBar.tsx), as a visual's header does.
    <div data-full-bleed='' className='flex h-full min-h-0 w-full min-w-0 flex-col bg-muted/50'>
      <p className='flex h-[var(--studio-bar-room,2.625rem)] shrink-0 items-center gap-2 pt-1 pr-6 pl-[max(1.5rem,calc(var(--studio-bar-inset,0px)+0.75rem))] font-mono text-xs text-muted-foreground'>
        <a
          className='truncate hover:text-foreground'
          href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${screenAddress(screen)}`}
        >
          {screen.address}
        </a>
        {[screen.scene, screen.theme].filter(Boolean).map(label => (
          <Fragment key={label}>
            <span>·</span>
            <span>{label}</span>
          </Fragment>
        ))}
        <span>·</span>
        <span className='tabular-nums'>{screen.width}px</span>
      </p>
      <div ref={ref} className='relative min-h-0 w-full flex-1 overflow-hidden'>
        {box && width > 0 && (
          // Inset on every side, so the edge and shadow aren't clipped by the stage.
          <div
            className='absolute overflow-hidden rounded-lg bg-background shadow-lg ring-1 ring-foreground/10'
            style={{ left: (box.width - width) / 2, top: INSET }}
          >
            <ScreenFrame screen={screen} width={width} height={box.height - 3 * INSET} interactive title={item.path} />
          </div>
        )}
      </div>
    </div>
  );
}
