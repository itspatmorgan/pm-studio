import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Item, Plate, type Action } from './grid';
import { Story } from './story';

// A guided clip: a short, silent film of the real thing in use, beside its name and an index of what it's showing. It
// plays while it's on screen. Reduced motion starts paused, and a canvas shows the still.

export type Beat = { at: number; say: string };

export function ClipItem({ name, src, poster, beats, children, first, action }: { name: string; src: string; poster: string; beats: Beat[]; children: ReactNode; first?: boolean; action?: Action }) {
  const reduced = useReduced();
  const video = useRef<HTMLVideoElement>(null);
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

  /** The line for a moment in the film, and how far through it that is. */
  const told = () => {
    const el = video.current;
    const t = el?.currentTime ?? 0;
    const i = Math.max(0, beats.findLastIndex(b => t >= b.at));
    const until = beats[i + 1]?.at ?? (el?.duration || beats[i].at + 5);
    return { i, part: (t - beats[i].at) / (until - beats[i].at) };
  };

  return (
    <Item
      first={first}
      action={action}
      name={name}
      figure={
        <Plate>
          <video ref={video} src={still ? undefined : src} poster={poster} muted loop playsInline preload="metadata" aria-label={`${name}, in use`} onTimeUpdate={() => setAt(told().i)} className="block aspect-[16/10] w-full object-cover" />
        </Plate>
      }
      index={
        <Story
          label={name}
          lines={beats.map(b => b.say)}
          at={at}
          running={onScreen && !still}
          through={() => told().part}
          onPick={i => {
            if (video.current) video.current.currentTime = beats[i].at + 0.01;
            setAt(i);
          }}
          playing={wanted}
          onToggle={() => setChosen(!wanted)}
        />
      }
    >
      {children}
    </Item>
  );
}

/** A film with nothing to tell but itself: silent, looping while it's on screen. */
export function Loop({ src, poster, label, className = '' }: { src: string; poster: string; label: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const el = video.current;
    if (!el || reduced || document.documentElement.dataset.previewSurface === 'embed') return;
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? void el.play().catch(() => {}) : el.pause()));
    seen.observe(el);
    return () => seen.disconnect();
  }, [reduced]);
  return <video ref={video} src={src} poster={poster} muted loop playsInline preload="metadata" aria-label={label} className={`block w-full ${className}`} />;
}
