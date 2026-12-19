import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import { Art } from './art';
import { serif, STUDIO } from './book';
import { Develop } from './develop';
import styles from './wow.module.css';

// The experiments under the street: the engine that draws every essay's art, shown by what it draws, and the mark,
// shown by the alphabet it comes from.

const stills = import.meta.glob<string>('../hosted-media/patterns/*.webp', { eager: true, import: 'default', query: '?url' });
const still = (pattern: string, dark: boolean) => stills[`../hosted-media/patterns/${pattern}-${dark ? 'dark' : 'light'}.webp`];

function Note({ title, children, href }: { title: string; children: ReactNode; href?: string }) {
  return (
    <figcaption className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
      <p className={`${serif} text-[1.3125rem] leading-snug`}>
        {href ? (
          <a href={href} className="group">
            {title} <span aria-hidden="true" className="font-sans text-[0.65em] text-muted-foreground transition-colors group-hover:text-foreground">↗</span>
          </a>
        ) : (
          title
        )}
      </p>
      <p className="text-[14px] text-muted-foreground">{children}</p>
    </figcaption>
  );
}

const drawings = [
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'streamlines', seed: 42, name: 'Streamlines' },
  { pattern: 'contours', seed: 310, name: 'Contours' },
  { pattern: 'ripples', seed: 21, name: 'Ripples' },
  { pattern: 'reaction-diffusion', seed: 88, name: 'Reaction-diffusion' },
  { pattern: 'field', seed: 7, name: 'Field' },
  { pattern: 'cells', seed: 130, name: 'Cells' },
] as const;

/** One large drawing, live, and the set it comes from. It moves through them by itself while it's on screen; the pixel
 * marks the one showing, and pressing another draws it. */
function PatternEngine() {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (!root.current) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio > 0.4), { threshold: [0, 0.4, 1] });
    seen.observe(root.current);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (!onScreen || reduced) return;
    const next = window.setTimeout(() => setAt(n => (n + 1) % drawings.length), 6000);
    return () => window.clearTimeout(next);
  }, [at, onScreen, reduced]);
  const drawing = drawings[at];
  return (
    <figure ref={root}>
      <Develop className={`${styles.lift} overflow-hidden border border-foreground/15`}>
        <div role="img" aria-label={`${drawing.name}, drawn by the Pattern Engine`} className="relative aspect-[4/5] md:aspect-[2/1]">
          <Art visual={{ pattern: drawing.pattern, seed: drawing.seed }} fps={30} />
        </div>
      </Develop>
      <div role="group" aria-label="Patterns" className="mt-3 grid grid-cols-4 gap-3 md:mt-5 md:gap-5">
        {drawings.map((d, i) => (
          <button key={d.pattern} type="button" onClick={() => setAt(i)} aria-label={d.name} aria-pressed={i === at} className="group relative aspect-[3/2] cursor-pointer overflow-hidden border border-foreground/15">
            <img src={still(d.pattern, dark)} alt="" loading="lazy" className={`size-full object-cover transition-opacity duration-300 ${i === at ? '' : 'opacity-55 group-hover:opacity-100'}`} />
            {i === at && <span aria-hidden="true" className="absolute bottom-2 left-2 size-[6px] rounded-[1px] bg-foreground" />}
          </button>
        ))}
      </div>
      <Note title="Pattern Engine" href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`}>
        Art for every essay
      </Note>
    </figure>
  );
}

// Braille, by which of its six dots are raised: 1 to 3 down the left, 4 to 6 down the right.
const letters: [string, number[]][] = [
  ['p', [1, 2, 3, 4]],
  ['a', [1]],
  ['t', [2, 3, 4, 5]],
  ['r', [1, 2, 3, 5]],
  ['i', [2, 4]],
  ['c', [1, 4]],
  ['k', [1, 3]],
];

/** The mark is a P in braille. Here's the rest of the name it starts, in the same pixels. */
function PixelMark() {
  return (
    <figure>
      <div role="img" aria-label="Patrick, spelled in braille with square pixels. The first letter is his mark." className={`${styles.lift} grid grid-cols-7 items-center gap-x-[4%] border border-foreground/15 bg-background px-[6%] py-[8%]`}>
        {letters.map(([letter, raised], n) => (
          <div key={letter} className="group/cell">
            <div className="grid grid-cols-2 gap-[3px] sm:gap-2 md:gap-3">
              {[1, 4, 2, 5, 3, 6].map(dot => (
                <span key={dot} className={`aspect-square rounded-[12%] transition-colors duration-200 ${raised.includes(dot) ? (n ? 'bg-foreground/20 group-hover/cell:bg-foreground' : 'bg-foreground') : 'bg-foreground/[0.04]'}`} />
              ))}
            </div>
            <p aria-hidden="true" className={`${styles.newsreader} mt-3 text-center md:mt-6 text-[1.125rem] italic md:text-[1.5rem] ${n ? 'text-muted-foreground' : ''}`}>
              {letter}
            </p>
          </div>
        ))}
      </div>
      <Note title="Pixel Mark">P, in braille</Note>
    </figure>
  );
}

export function Experiments() {
  return (
    <div className="flex flex-col gap-20 md:gap-32">
      <PatternEngine />
      <PixelMark />
    </div>
  );
}
