import { pick } from '../button';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Caption, Press, Range } from '../figure';
import { useInk } from '../ink';
import { PatternCanvas, visualSearch } from '../pattern-engine';
import { useDark, useReduced, held } from '../theme-hooks';
import harmonograph_light from '../../assets/hosted-media/patterns/harmonograph-light.webp';
import harmonograph_dark from '../../assets/hosted-media/patterns/harmonograph-dark.webp';
import ridgelines_light from '../../assets/hosted-media/patterns/ridgelines-light.webp';
import ridgelines_dark from '../../assets/hosted-media/patterns/ridgelines-dark.webp';
import streamlines_light from '../../assets/hosted-media/patterns/streamlines-light.webp';
import streamlines_dark from '../../assets/hosted-media/patterns/streamlines-dark.webp';
import contours_light from '../../assets/hosted-media/patterns/contours-light.webp';
import contours_dark from '../../assets/hosted-media/patterns/contours-dark.webp';
import ripples_light from '../../assets/hosted-media/patterns/ripples-light.webp';
import ripples_dark from '../../assets/hosted-media/patterns/ripples-dark.webp';
import reaction_diffusion_light from '../../assets/hosted-media/patterns/reaction-diffusion-light.webp';
import reaction_diffusion_dark from '../../assets/hosted-media/patterns/reaction-diffusion-dark.webp';
import field_light from '../../assets/hosted-media/patterns/field-light.webp';
import field_dark from '../../assets/hosted-media/patterns/field-dark.webp';
import cells_light from '../../assets/hosted-media/patterns/cells-light.webp';
import cells_dark from '../../assets/hosted-media/patterns/cells-dark.webp';

// The Pattern Engine, there to be drawn with in the page: one drawing, large and live, beside seven others it can make.

const still = held();
// Each still by name, not by searching the folder: a site that installs UADS has only the folder's manifest, and its build turns an
// import of a hosted file into the file's released address, which a search can't find.
const stills = {
  'harmonograph': { light: harmonograph_light, dark: harmonograph_dark },
  'ridgelines': { light: ridgelines_light, dark: ridgelines_dark },
  'streamlines': { light: streamlines_light, dark: streamlines_dark },
  'contours': { light: contours_light, dark: contours_dark },
  'ripples': { light: ripples_light, dark: ripples_dark },
  'reaction-diffusion': { light: reaction_diffusion_light, dark: reaction_diffusion_dark },
  'field': { light: field_light, dark: field_dark },
  'cells': { light: cells_light, dark: cells_dark },
} as const;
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
  const image = (pattern: (typeof drawings)[number]['pattern']) => stills[pattern][dark ? 'dark' : 'light'];
  const ink = useInk(dark);
  return (
    <figure ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div className="relative col-span-4 row-span-4 aspect-square touch-pan-y overflow-hidden border border-(--line)">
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
            className={`${pick} aspect-square`}
          >
            <img src={image(p.pattern)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </button>
        ))}
      </div>
      <Caption
        spread
        controls={
          <>
            <Range name="Scale" value={scale} min={0.5} max={2} onChange={setScale} />
            <Range name="Line" value={weight} min={0.5} max={2.5} onChange={setWeight} />
            <Press onClick={() => setSeed(1 + Math.floor(Math.random() * 998))}>Draw another</Press>
          </>
        }
      >
        {d.name}, <span className="whitespace-nowrap">no. {seed}</span>
      </Caption>
    </figure>
  );
}
