import { useEffect, useRef, useState, type ReactNode } from 'react';
import { caption } from '../type';
import { useDark, useReduced } from '../theme-hooks';

// Every version of one picture, in the order it was made, with the note that led from each to the next. It goes through them once as it
// comes into view and rests on the one that was picked. Choosing one stops it there.

export type Version = { /** The picture, for light and dark. */ light: string; dark: string; /** What's in it, for someone who can't see it. */ alt: string; /** What was said about it. */ note: string };

const HOLD = 2600;

export function Versions({ versions, opens }: { versions: Version[]; /** A way into the real thing, in the corner under the picture. */ opens?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const last = versions.length - 1;
  const [at, setAt] = useState(last);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced || document.documentElement.dataset.previewSurface === 'embed') return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setAt(0);
      setPlaying(true);
      seen.disconnect();
    }, { threshold: 0.5 });
    seen.observe(el);
    return () => seen.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!playing) return;
    if (at === last) return setPlaying(false);
    const t = window.setTimeout(() => setAt(at + 1), HOLD);
    return () => window.clearTimeout(t);
  }, [playing, at, last]);

  return (
    <figure ref={root} className="text-left">
      <div className="relative aspect-[16/9] overflow-hidden border border-foreground/20">
        {versions.map((v, i) => (
          <img key={v.light} src={dark ? v.dark : v.light} alt={i === at ? v.alt : ''} aria-hidden={i !== at} className={`absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${i === at ? '' : 'opacity-0'}`} />
        ))}
      </div>
      {/* A bar under the picture, so the way in never covers it. It has room for two lines on a phone, so nothing moves as the notes change. */}
      <div className="relative border border-t-0 border-foreground/20 max-md:pb-10">
        <figcaption className={`${caption} px-4 max-md:min-h-[calc(2lh+20px)] max-md:py-2.5 md:flex md:h-[39px] md:items-center md:pr-52`} aria-live={playing ? 'off' : 'polite'}>{versions[at].note}</figcaption>
        {opens}
      </div>
      <ol className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7">
        {versions.map((v, i) => (
          <li key={v.light}>
            <button
              type="button"
              aria-label={`Version ${i + 1} of ${versions.length}${i === last ? ', picked' : ''}`}
              aria-pressed={i === at}
              onClick={() => {
                setPlaying(false);
                setAt(i);
              }}
              className="group block w-full cursor-pointer"
            >
              <span className={`block overflow-hidden border transition-[border-color,opacity] ${i === at ? 'border-(--pen)' : 'border-foreground/20 opacity-60 group-hover:opacity-100'}`}>
                <img src={dark ? v.dark : v.light} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              </span>
              <span className={`mt-2 block text-[13px] tabular-nums ${i === at ? '' : 'text-muted-foreground'}`}>{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </figure>
  );
}
