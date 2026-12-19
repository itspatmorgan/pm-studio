import { useEffect, useRef, useState } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import film from '../../hosted-media/tide.mp4';
import still from '../../hosted-media/tide.jpg';
import filmDark from '../../hosted-media/tide-dark.mp4';
import stillDark from '../../hosted-media/tide-dark.jpg';
import { serif } from '../book';

// Design Studio in use, on one small design made in it for this: Tide, a clock you read by the water. The film is the figure, and the
// four lines under it are the way a design goes there, and the way to any part of it.

const beats: { at: number; name: string }[] = [
  { at: 0, name: 'Write it down' },
  { at: 6.2, name: 'Make it real' },
  { at: 12.9, name: 'Tune it by feel' },
  { at: 23.95, name: 'Compare every version' },
];

export function InUse() {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const reduced = useReduced();
  const dark = useDark(root);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  // What the visitor last chose. Until then it plays, unless they've asked for less motion.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reduced;
  const embed = document.documentElement.dataset.previewSurface === 'embed';

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.intersectionRatio >= 0.35), { threshold: [0, 0.35, 1] });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || embed) return;
    if (!playing || !seen) return el.pause();
    void el.play().catch(() => {});
    let raf = 0;
    const tick = () => {
      const t = el.currentTime;
      const i = Math.max(0, beats.findLastIndex(b => t >= b.at));
      setAt(i);
      const until = beats[i + 1]?.at ?? (el.duration || 32.9);
      bars.current.forEach((bar, k) => bar && (bar.style.transform = `scaleX(${k === i ? Math.min(1, (t - beats[i].at) / (until - beats[i].at)) : 0})`));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, seen, embed, dark]);

  return (
    <div ref={root}>
      <button type="button" aria-label={playing ? 'Pause the film' : 'Play the film'} onClick={() => setChosen(!playing)} className="group relative block w-full cursor-pointer overflow-hidden border border-foreground/20">
        <video ref={video} src={embed ? undefined : dark ? filmDark : film} poster={dark ? stillDark : still} muted loop playsInline preload="metadata" aria-label="A clock being designed in Design Studio: its brief, the working clock, its dials, and nine versions of it on a canvas" className="block aspect-[16/10] w-full object-cover" />
        <span className={`absolute right-0 bottom-0 bg-(--brand-stock) px-4 py-2.5 text-[14px] text-(--brand-on-stock) transition-opacity ${playing ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 md:mt-8 md:grid-cols-4">
        {beats.map((b, i) => (
          <li key={b.name}>
            <button
              type="button"
              aria-pressed={at === i}
              onClick={() => {
                if (video.current) video.current.currentTime = b.at + 0.02;
                setAt(i);
              }}
              className="group block w-full cursor-pointer text-left"
            >
              <span className="relative block h-px bg-foreground/20">
                <i ref={el => void (bars.current[i] = el)} className="absolute inset-x-0 -top-px h-[3px] origin-left bg-(--pen)" style={{ transform: 'scaleX(0)' }} />
              </span>
              <span className={`${serif} mt-4 block text-[1.1875rem] leading-tight decoration-foreground/40 underline-offset-4 group-hover:underline`}>{b.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
