import { useEffect, useRef, useState } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { HugeiconsIcon, PauseIcon, PlayIcon } from '@/systems/website/libraries/icons';
import { Pixel, usePixel } from './pixel-line';
import styles from './wow.module.css';

// A guided clip: a short, silent film of the real thing in use, and what it's showing, in words, as it shows it. The
// pixel steps along the line being told; pressing a line goes to it. It plays while it's on screen. Reduced motion
// starts paused, and a canvas shows the still.

export type Beat = { at: number; say: string };

export function Clip({ src, poster, beats, label }: { src: string; poster: string; beats: Beat[]; label: string }) {
  const reduced = useReduced();
  const video = useRef<HTMLVideoElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const { pixel, place } = usePixel(row);
  const [at, setAt] = useState(0);
  // What the visitor last chose; until then it plays, unless they've asked for less motion.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [onScreen, setOnScreen] = useState(false);
  const wanted = chosen ?? !reduced;
  const still = typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.4), { threshold: [0, 0.4, 1] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || still) return;
    if (wanted && onScreen) void el.play().catch(() => {});
    else el.pause();
  }, [wanted, onScreen, still, src]);

  useEffect(() => {
    let raf = 0;
    const tell = () => {
      const el = video.current;
      const t = el?.currentTime ?? 0;
      const end = el?.duration || beats[beats.length - 1].at + 5;
      let i = 0;
      beats.forEach((b, n) => {
        if (t >= b.at) i = n;
      });
      setAt(i);
      const until = beats[i + 1]?.at ?? end;
      place(row.current?.querySelectorAll<HTMLElement>('[data-beat]')[i], (t - beats[i].at) / (until - beats[i].at));
      if (onScreen && !still) raf = requestAnimationFrame(tell);
    };
    tell();
    return () => cancelAnimationFrame(raf);
  }, [beats, onScreen, place, still]);

  return (
    <figure>
      <video ref={video} src={still ? undefined : src} poster={poster} muted loop playsInline preload="metadata" aria-label={label} className={`${styles.lift} block aspect-[16/10] w-full rounded-md border border-foreground/10 bg-background object-cover`} />
      <figcaption className="mt-5 flex items-start gap-6">
        <div ref={row} className={`${styles.newsreader} relative flex flex-1 flex-wrap gap-x-7 gap-y-2 text-[1rem] leading-snug md:text-[1.125rem]`}>
          {beats.map((b, i) => (
            <button
              key={b.say}
              type="button"
              data-beat
              aria-current={i === at ? 'step' : undefined}
              onClick={() => {
                if (video.current) video.current.currentTime = b.at + 0.01;
              }}
              className={`cursor-pointer pb-1 text-left transition-colors ${i === at ? 'text-foreground' : 'text-muted-foreground/70 hover:text-foreground'}`}
            >
              {b.say}
            </button>
          ))}
          <Pixel ref={pixel} />
        </div>
        <button type="button" onClick={() => setChosen(!wanted)} aria-label={`${wanted ? 'Pause' : 'Play'}: ${label}`} className="-m-2 cursor-pointer p-2 pt-2.5 text-muted-foreground transition-colors hover:text-foreground">
          <HugeiconsIcon icon={wanted ? PauseIcon : PlayIcon} size={15} />
        </button>
      </figcaption>
    </figure>
  );
}
