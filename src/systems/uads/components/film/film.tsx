import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Caption } from '../figure';
import { useDark, useReduced, held } from '../theme-hooks';
import { listed, rowLink } from '../type';

// Silent films of real work. The line under one says what's happening in it as it happens, and where there are several their names are
// the way between them. Films play while they're on screen. With less motion asked for they wait to be started.

export type Place = { name: string; /** For someone who can't see it. */ says: string; /** The film and its still, for each mode. */ light: [string, string]; dark: [string, string]; beats: { at: number; says: string }[] };

export function Films({ places, note, opens }: { places: Place[]; /** The way into the real one, in the film's corner. */ opens?: ReactNode; /** What's true of all of them, across from the line for each. */ note?: string }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const reduced = useReduced();
  const dark = useDark(root);
  const [at, setAt] = useState(0);
  const [beat, setBeat] = useState(0);
  // One that was asked for stays. Otherwise each goes on to the next.
  const [stay, setStay] = useState(false);
  const [seen, setSeen] = useState(false);
  // What the visitor last chose. Until then it plays, unless they've asked for less motion.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reduced;
  const embed = held();
  const place = places[at];
  const [film, still] = dark ? place.dark : place.light;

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
      setBeat(Math.max(0, places[at].beats.findLastIndex(b => el.currentTime >= b.at)));
      bars.current.forEach((bar, k) => bar && (bar.style.transform = `scaleX(${k === at && el.duration ? el.currentTime / el.duration : 0})`));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, seen, embed, film, at, places]);

  const go = (i: number) => {
    setBeat(0);
    setAt(i);
  };
  return (
    <figure ref={root}>
      {/* The edge is out here, so what's in the corner sits inside it. */}
      <div className="relative border border-(--line)">
        <button type="button" aria-label={playing ? 'Pause the film' : 'Play the film'} onClick={() => setChosen(!playing)} className="group relative block w-full cursor-pointer overflow-hidden">
          <video
            ref={video}
            src={embed ? undefined : film}
            poster={still}
            muted
            loop={stay || places.length === 1}
            onEnded={() => go((at + 1) % places.length)}
            playsInline
            preload="metadata"
            aria-label={place.says}
            className="block aspect-[16/10] w-full object-cover"
          />
          <span className={`absolute ${opens ? 'left-0' : 'right-0'} bottom-0 bg-(--stock) px-4 py-2.5 text-[14px] text-(--on-stock) transition-opacity ${playing ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}>{playing ? 'Pause' : 'Play'}</span>
        </button>
        {opens}
      </div>
      <Caption aside={note}>{place.beats[beat]?.says}</Caption>
      {places.length > 1 && <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 md:mt-8 md:grid-cols-4">
        {places.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              aria-pressed={at === i}
              onClick={() => {
                setStay(true);
                setChosen(true);
                if (i === at && video.current) video.current.currentTime = 0;
                go(i);
              }}
              className="group block w-full cursor-pointer text-left"
            >
              <span className="relative block h-px bg-(--line)">
                <i ref={el => void (bars.current[i] = el)} className="absolute inset-x-0 -top-px h-[3px] origin-left bg-(--pen)" style={{ transform: 'scaleX(0)' }} />
              </span>
              <span className={`${listed} ${rowLink} mt-4 block transition-colors ${at === i ? '' : 'text-muted-foreground'}`}>{p.name}</span>
            </button>
          </li>
        ))}
      </ol>}
    </figure>
  );
}

/**
 * A film with nothing to tell but itself: silent, looping while it's on screen. `whole` is for a small film that's served with the page.
 * It's fetched in one piece before it plays, because Safari only plays from an address that will send part of a file, and a site's own
 * host may not. `from` is for one that begins with something that only happens once: at its end it goes back to there, in seconds.
 */
export function Loop({ src, poster, label, whole, from, className = '' }: { src: string; poster: string; label: string; whole?: boolean; from?: number; className?: string }) {
  const again = (el: HTMLVideoElement) => {
    el.currentTime = from ?? 0;
    void el.play().catch(() => {});
  };
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReduced();
  const [fetched, setFetched] = useState<string>();
  const file = whole ? fetched : src;
  useEffect(() => {
    const el = video.current;
    if (!el || !whole || reduced || held()) return;
    const stop = new AbortController();
    let made: string | undefined;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      fetch(src, { signal: stop.signal })
        .then(answer => (answer.ok ? answer.blob() : Promise.reject(new Error(answer.statusText))))
        .then(film => {
          if (!stop.signal.aborted) setFetched((made = URL.createObjectURL(film)));
        })
        // The browser can still try the address itself.
        .catch(() => !stop.signal.aborted && setFetched(src));
    }, { rootMargin: '300px' });
    near.observe(el);
    return () => {
      near.disconnect();
      stop.abort();
      setFetched(undefined);
      if (made) URL.revokeObjectURL(made);
    };
  }, [src, whole, reduced]);
  useEffect(() => {
    const el = video.current;
    if (!el || !file || reduced || held()) return;
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? void el.play().catch(() => {}) : el.pause()));
    seen.observe(el);
    return () => seen.disconnect();
  }, [file, reduced]);
  return <video ref={video} src={file} poster={poster} muted loop={from === undefined} onEnded={from === undefined ? undefined : e => again(e.currentTarget)} playsInline preload="metadata" aria-label={label} className={`block w-full ${className}`} />;
}
