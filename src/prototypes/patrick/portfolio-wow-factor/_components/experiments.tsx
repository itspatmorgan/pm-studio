import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { PixelWaveText, enablePixelHover, pixelWave } from '@/systems/website/components/pixel-wave-text';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Art } from './art';
import { LiveWindow, serif, STUDIO } from './book';
import { Develop } from './develop';
import ruaPoster from '../assets/live/rua.webp';

// The experiments, each one working where it stands: a street to walk, patterns to draw, type to brush, the mark to
// wake. An uneven page, like a spread in a sketchbook: the street takes most of it, and the small ones sit off its grid.

function Note({ title, children, href, large = false }: { title: string; children?: ReactNode; href?: string; large?: boolean }) {
  return (
    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
      <p className={`${serif} ${large ? 'text-[1.75rem] leading-[1.1] md:text-[2.25rem]' : 'text-[1.3125rem] leading-snug'}`}>
        {href ? (
          <a href={href} className="group">
            {title} <span aria-hidden="true" className="font-sans text-[0.65em] text-muted-foreground transition-colors group-hover:text-foreground">↗</span>
          </a>
        ) : (
          title
        )}
      </p>
      {children && <p className="text-[14px] text-muted-foreground">{children}</p>}
    </figcaption>
  );
}

function Framed({ children }: { children: ReactNode }) {
  return (
    <Develop className="overflow-hidden border border-foreground/15">{children}</Develop>
  );
}

// The kinds of drawing the Pattern Engine steps through here, each with a seed.
const drawings = [
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'attractor-3d', seed: 12, name: '3D attractor' },
  { pattern: 'ripples', seed: 21, name: 'Ripples' },
  { pattern: 'field', seed: 7, name: 'Field' },
] as const;

/** The Pattern Engine, to play with: a press draws the next pattern. */
function PatternPlay() {
  const [at, setAt] = useState(0);
  const drawing = drawings[at % drawings.length];
  // Each time round, every pattern comes back with a new seed.
  const seed = drawing.seed + Math.floor(at / drawings.length);
  return (
    <button type="button" onClick={() => setAt(n => n + 1)} className="relative block aspect-[4/5] w-full cursor-pointer" aria-label={`${drawing.name}, seed ${seed}. Draw another`}>
      <Art visual={{ pattern: drawing.pattern, seed }} fps={30} />
      <span className="absolute bottom-4 left-4 bg-background/85 px-2 py-1 font-mono text-[11px] text-muted-foreground">
        {drawing.name}, seed {seed}
      </span>
      <span className="absolute right-4 bottom-4 rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm">Draw another →</span>
    </button>
  );
}

/** Flips through pixels as it arrives. After that, letters near the pointer turn to pixels, and a press plays it again. */
function PixelWords() {
  const ref = useRef<HTMLElement>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const reduced = useReduced();
  const play = () => {
    stop.current?.();
    if (ref.current && !reduced) stop.current = pixelWave(ref.current, 0);
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const off = enablePixelHover(el);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!reduced) stop.current = pixelWave(el, 0.5);
      },
      { threshold: 1 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      off();
      stop.current?.();
    };
  }, [reduced]);
  return (
    <button type="button" onClick={play} aria-label="Unknown Arts. Play the pixel wave" className="flex aspect-[16/9] w-full cursor-pointer items-center justify-center [container-type:inline-size]">
      <PixelWaveText ref={ref} text="Unknown Arts" initialSans className="text-[length:13cqw] leading-none font-medium tracking-tight" />
    </button>
  );
}

export function Experiments() {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-20 md:gap-x-10 md:gap-y-28">
      <figure className="col-span-12 flex flex-col gap-7">
        <LiveWindow src={`${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6`} poster={ruaPoster} label="Rua dos Azulejos, live" enter="Walk the street" />
        <Note title="Rua dos Azulejos" large href={`${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts/r1aknvcgepcmsxvj`}>
          Walk a Lisbon street, then tile a house of your own
        </Note>
      </figure>

      <figure className="col-span-12 flex flex-col gap-6 md:col-span-5">
        <Framed>
          <PatternPlay />
        </Framed>
        <Note title="Pattern Engine" href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`}>
          Art for every essay
        </Note>
      </figure>

      <div className="col-span-12 flex flex-col gap-20 md:col-span-7 md:gap-24 md:pt-32">
        <figure className="flex flex-col gap-6">
          <Framed>
            <PixelWords />
          </Framed>
          <Note title="Pixel Wave" href={`${STUDIO}/systems/v4576ka1mbpbqdp1/components/pixel-wave-text`} />
        </figure>
        <figure className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <div className={`relative flex aspect-square items-center justify-center border border-foreground/15`} data-logo-cycle-trigger>
            <Logo trigger="container" className="size-1/2" />
          </div>
          <Note title="Pixel Mark">P, in braille</Note>
        </figure>
      </div>
    </div>
  );
}
