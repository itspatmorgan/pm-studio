import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Caption, Press, Range } from '../figure';
import { useInk } from '../ink';
import { PatternCanvas, visualSearch } from '../pattern-engine';
import { useDark, useReduced } from '../theme-hooks';

// The Pattern Engine, there to be drawn with in the page: one drawing, large and live, beside seven others it can make.

const still = document.documentElement.dataset.previewSurface === 'embed';
const stills = import.meta.glob<string>('../../assets/hosted-media/patterns/*.webp', { eager: true, import: 'default', query: '?url' });
const drawings = [
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'streamlines', seed: 42, name: 'Streamlines' },
  { pattern: 'contours', seed: 310, name: 'Contours' },
  { pattern: 'ripples', seed: 21, name: 'Ripples' },
  { pattern: 'reaction-diffusion', seed: 88, name: 'Reaction' },
  { pattern: 'field', seed: 7, name: 'Field' },
  { pattern: 'cells', seed: 130, name: 'Cells' },
] as const;

/** One drawing, live, with the other seven beside it. Pressing one draws it. */
export function PatternField({ opens }: { /** The way into the workbench, in its corner, given the address of the drawing that's up. */ opens?: (search: string) => ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  const [seed, setSeed] = useState<number>(drawings[0].seed);
  const [scale, setScale] = useState(1);
  const [weight, setWeight] = useState(1);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '200px' });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const d = drawings[at];
  const image = (pattern: string) => stills[`../../assets/hosted-media/patterns/${pattern}-${dark ? 'dark' : 'light'}.webp`];
  const ink = useInk(dark);
  return (
    <figure ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div className="relative col-span-4 row-span-4 aspect-square touch-pan-y overflow-hidden border border-foreground/20">
          <img src={image(d.pattern)} alt="" className="absolute inset-0 size-full object-cover" />
          {seen && !still && (
            <div className="absolute inset-0">
              <PatternCanvas pattern={d.pattern} seed={seed} theme={dark ? 'dark' : 'light'} colors={{ bg: ink.bg, ink: ink.ink }} settings={{ scale, weight }} motion={!reduced} label={`${d.name}, being drawn`} />
            </div>
          )}
          {opens?.(visualSearch({ version: 2, pattern: d.pattern, seed, settings: { scale, weight } }))}
        </div>
        {drawings.map((p, i) => (
          <button
            key={p.pattern}
            type="button"
            aria-label={p.name}
            title={p.name}
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setSeed(p.seed);
            }}
            className="relative aspect-square cursor-pointer overflow-hidden border border-foreground/20 transition-colors hover:border-(--pen) aria-pressed:border-(--pen) aria-pressed:outline aria-pressed:outline-(--pen)"
          >
            <img src={image(p.pattern)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </button>
        ))}
      </div>
      <Caption
        controls={
          <>
            <Range name="Scale" value={scale} min={0.5} max={2} onChange={setScale} />
            <Range name="Line" value={weight} min={0.5} max={2.5} onChange={setWeight} />
            <Press onClick={() => setSeed(1 + Math.floor(Math.random() * 998))}>Draw another</Press>
          </>
        }
      >
        {d.name}, no. {seed}
      </Caption>
    </figure>
  );
}
