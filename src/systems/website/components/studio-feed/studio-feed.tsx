import { useEffect, useRef, type CSSProperties } from 'react';
import { Logo } from '../logo';
import { PatternArt } from '../pattern-engine';
import { PixelWaveText, pixelWave, resetPixelWave, resolvePixelWave } from '../pixel-wave-text';

// The Studio feed's visuals and Home's row of them, ported from itspatmorgan.com's src/components/studio-feed/StudioFeedVisual.astro,
// StudioFeedRow.astro and src/scripts/studio-feed.ts. The row's styles are styles/site/studio-feed.css, its <style> block as written.

/** A visual the site draws live with its own components. Every other item shows the stills Studio drew, in light and dark. */
type StudioFeedDrawing = 'pattern-engine' | 'pixel-wave' | 'pixel-mark';

type StudioFeedItem = {
  id: string;
  title: string;
  /** What it is, in a few words. */
  line: string;
  /** Where it opens in Studio. */
  href: string;
  drawing?: StudioFeedDrawing;
  still?: { light: string; dark: string };
};

/** Each tile's shape on Home's row: the lead is wide, the rest square. The row splits its width in proportion, so the tiles share one height. */
const tileRatio = (index: number) => (index === 0 ? 1200 / 630 : 1);

const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** Pixel Wave plays once as it comes into view and again under the pointer. With reduced motion, the words rest resolved. */
function PixelWaveDrawing({ large }: { large: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    resolvePixelWave(container);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let animating = false;
    let cancel = () => {};
    const play = () => {
      if (animating) return;
      animating = true;
      resetPixelWave(container);
      cancel = pixelWave(container, 0);
      window.setTimeout(() => (animating = false), container.querySelectorAll('[data-pw-char]').length * 80 + 700);
    };
    const anchor = container.closest('a');
    anchor?.addEventListener('pointerenter', play);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.6 },
    );
    observer.observe(container);
    return () => {
      anchor?.removeEventListener('pointerenter', play);
      observer.disconnect();
      cancel();
    };
  }, []);
  return (
    <div className={`flex h-full items-center ${large ? 'px-6 sm:px-12' : 'px-6 sm:px-8'}`}>
      <PixelWaveText ref={ref} text="A tactile text reveal." as="p" wave="studio-feed-pixel-wave" className={`leading-[1.05] font-medium tracking-tight ${large ? 'text-[2rem] sm:text-6xl' : 'text-[1.75rem] sm:text-[2rem]'}`} />
    </div>
  );
}

/** A feed item's visual. It fills the box its tile gives it. `large` is the Studio page's full-width frame, where the words and marks grow with it. */
function StudioFeedVisual({ item, large = false }: { item: StudioFeedItem; large?: boolean }) {
  return (
    <div className="texture-bg absolute inset-0 overflow-hidden bg-card">
      {item.drawing === 'pattern-engine' && (
        <div className="absolute inset-0">
          {/* Pattern Engine's tile plays one of its patterns, as an article's art does. */}
          <PatternArt visual={{ pattern: 'harmonograph', seed: 164 }} pointer={false} />
        </div>
      )}
      {item.drawing === 'pixel-wave' && <PixelWaveDrawing large={large} />}
      {item.drawing === 'pixel-mark' && (
        <div className={`flex h-full items-center justify-center ${large ? 'gap-6 sm:gap-10' : 'gap-6'}`}>
          <Logo trigger="container" className={large ? 'size-[72px] sm:size-[120px]' : 'size-[72px]'} />
          <Logo trigger="container" className={large ? 'size-10 opacity-80 sm:size-16' : 'size-10 opacity-80'} />
          <Logo trigger="container" className={large ? 'size-6 opacity-60 sm:size-8' : 'size-6 opacity-60'} />
        </div>
      )}
      {!item.drawing && item.still && (
        <>
          <img src={item.still.light} alt={item.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover dark:hidden" />
          <img src={item.still.dark} alt={item.title} loading="lazy" decoding="async" className="absolute inset-0 hidden h-full w-full object-cover dark:block" />
        </>
      )}
    </div>
  );
}

/** Home's Studio feed: one row of tiles, each opening its piece in Studio. */
function StudioFeedRow({ items }: { items: StudioFeedItem[] }) {
  return (
    <ul className="feed-row" aria-label="Studio feed">
      {items.map((item, i) => (
        <li key={item.id} className="feed-tile" style={{ '--ratio': tileRatio(i) } as CSSProperties}>
          <a href={item.href} {...external(item.href)} className="group flex h-full flex-col" data-logo-cycle-trigger>
            <div className="feed-frame relative overflow-hidden rounded-xl border border-border bg-card transition-[translate,box-shadow] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-black/5 dark:group-hover:shadow-black/20">
              <StudioFeedVisual item={item} />
            </div>
            <div className="mt-3 flex min-w-0 items-baseline gap-2 text-sm">
              <h3 className="shrink-0 font-medium tracking-tight">{item.title}</h3>
              <p className="truncate text-muted-foreground">{item.line}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

export { StudioFeedRow, StudioFeedVisual, tileRatio, type StudioFeedDrawing, type StudioFeedItem };
