import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { PixelWaveText, enablePixelHover, pixelWave } from '@/systems/website/components/pixel-wave-text';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Art } from './art';
import { CropMarks, LiveWindow, serif, STUDIO } from './book';
import { Develop } from './develop';
import ruaPoster from '../assets/live/rua.webp';

// The experiments, each one working where it stands: a street to walk, patterns to draw, type to brush, the mark to
// wake. An uneven page, like a spread in a sketchbook: the street takes most of it, and the small ones sit off its grid.

function Note({ title, children, href, action, large = false }: { title: string; children: ReactNode; href?: string; action?: string; large?: boolean }) {
  return (
    <figcaption>
      <p className={`${serif} ${large ? 'text-[1.75rem] leading-[1.1] md:text-[2.25rem]' : 'text-[1.3125rem] leading-snug'}`}>{title}</p>
      <p className="mt-2 max-w-[44ch] text-[14px] leading-relaxed text-pretty text-muted-foreground">{children}</p>
      {href && (
        <a href={href} className="mt-3 inline-block text-[13px] underline decoration-foreground/25 underline-offset-[3px] transition-colors hover:decoration-foreground">
          {action}
        </a>
      )}
    </figcaption>
  );
}

function Framed({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <CropMarks />
      <Develop className="overflow-hidden border border-foreground/15">{children}</Develop>
    </div>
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
        <Note title="Rua dos Azulejos" large href={`${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts/r1aknvcgepcmsxvj`} action="See how it was made">
          A street in Lisbon where every house wears a different Portuguese tile tradition. Walk along it, lift a tile off a wall, and design a house of your own.
        </Note>
      </figure>

      <figure className="col-span-12 flex flex-col gap-6 md:col-span-5">
        <Framed>
          <PatternPlay />
        </Framed>
        <Note title="Pattern Engine" href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`} action="Open it in my studio">
          Draws the feature art for each Unknown Arts article from settings it keeps.
        </Note>
      </figure>

      <div className="col-span-12 flex flex-col gap-20 md:col-span-7 md:gap-24 md:pt-32">
        <figure className="flex flex-col gap-6">
          <Framed>
            <PixelWords />
          </Framed>
          <Note title="Pixel Wave" href={`${STUDIO}/systems/v4576ka1mbpbqdp1/components/pixel-wave-text`} action="Open it in my studio">A split-flap reveal: letters flip through Geist Pixel and settle into Geist Sans.</Note>
        </figure>
        <figure className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-6 sm:grid-cols-[11rem_minmax(0,1fr)] md:ml-auto md:w-[78%]">
          <div className={`relative flex aspect-square items-center justify-center border border-foreground/15`} data-logo-cycle-trigger>
            <CropMarks />
            <Logo trigger="container" className="size-1/2" />
          </div>
          <Note title="Pixel Mark">My mark: four pixels that spell P in braille.</Note>
        </figure>
      </div>
    </div>
  );
}
