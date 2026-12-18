/** @studio-id vy0xnczyp64qr5fw */
import { useEffect, useRef, useState, type ComponentType, type MutableRefObject, type ReactNode } from 'react';
import { FormatContext, type Format } from '@/systems/website/components/case-study';
import { HugeiconsIcon, Moon02Icon, PauseIcon, PlayIcon, Sun03Icon } from '@/systems/website/libraries/icons';
import { JobReview } from '@/systems/website/components/sublime';
import { QueryBuilderDemo } from '@/systems/website/components/query-builder';
import { Workspace } from '@/systems/website/components/studio-case';
import { AgentFlow } from '@/systems/website/components/expansion';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { Logo } from '@/systems/website/components/logo';
import { social } from '@/systems/website/components/site-shell';
import { useDark, usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { CurrentWork, closing, essays, hero, newsletter, studioUrl, work } from './_components/content';
import { MaterialMark, type MarkApi } from './_components/material-mark';
import paperDark from './assets/unknown-arts/paper-dark.webp';
import paperLight from './assets/unknown-arts/paper-light.webp';
import stairs from './assets/unknown-arts/collage-stairs.webp';
import styles from './_components/wow.module.css';

// The homepage direction Patrick picked from the first round: literary type (Newsreader over Geist), a plain top
// navigation with small live touches, a highlight reel of the real work in motion, and the braille P as one living
// thing that runs through the page, cut from the Unknown Arts collage. Writing brings the Pattern Engine in.

const SLIDE_MS = 12000;

// Each case study's demo, the same scene its page plays. Sublime and Studio scenes lay themselves out for the reel's
// format; Query and Expansion demos draw their own stage, so their tour controls are hidden and the reel's own stand in.
const reel: { slug: (typeof work)[number]['slug']; product: string; Scene: ComponentType }[] = [
  { slug: 'sublime-agents', product: 'sb', Scene: JobReview },
  { slug: 'query-language', product: '', Scene: QueryBuilderDemo },
  { slug: 'design-studio', product: 'sc', Scene: Workspace },
  { slug: 'expansion', product: 'xp', Scene: AgentFlow },
];
const WIDE: Format = { width: 1600, height: 1000, inset: 112, top: 88, ring: 16 };
const SQUARE: Format = { width: 1080, height: 1080, inset: 56, top: 56, ring: 14 };

function useLocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' }));
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** Flips the nearest theme boundary, as the site's own switch does in Studio. */
function ThemeToggle() {
  const ref = useRef<HTMLButtonElement>(null);
  const dark = useDark(ref);
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`;
  const toggle = () => {
    const el = ref.current?.closest<HTMLElement>('[data-color-mode]');
    if (!el) return;
    const next = el.dataset.colorMode === 'dark' ? 'light' : 'dark';
    el.dataset.colorMode = next;
    el.style.colorScheme = next;
  };
  return (
    <button ref={ref} type="button" onClick={toggle} aria-label={label} title={label} className="-mr-2 inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
      <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={17} />
    </button>
  );
}

function TopLine() {
  const time = useLocalTime();
  return (
    <div className="border-b border-foreground/10">
      <div className="mx-auto flex max-w-[1136px] items-center justify-between gap-4 px-6 py-2 font-mono text-xs text-muted-foreground sm:px-8 lg:px-14">
        <a href={studioUrl} target="_blank" rel="noopener" className="group inline-flex items-center gap-2 transition-colors hover:text-foreground">
          <span className={`size-1.5 rounded-[1px] bg-accent ${styles.pulse}`} aria-hidden="true" />
          <span>
            Playground<span className="hidden sm:inline">: experiments in progress, live in Studio</span> ↗
          </span>
        </a>
        <span className="tabular-nums whitespace-nowrap">Los Angeles · {time || '—'}</span>
      </div>
    </div>
  );
}

function Nav() {
  return (
    <header className="mx-auto flex w-full max-w-[1136px] items-center justify-between px-6 py-5 sm:px-8 lg:px-14">
      <a href="https://itspatmorgan.com" className="flex items-center gap-2.5 text-sm font-medium">
        <Logo className="size-7" />
        <span className="hidden sm:inline">Patrick Morgan</span>
      </a>
      <nav aria-label="Main" className="flex items-center gap-4 text-sm text-muted-foreground sm:gap-6">
        <a href="https://itspatmorgan.com/work" className="transition-colors hover:text-foreground">Work</a>
        <a href="https://itspatmorgan.com/writing" className="transition-colors hover:text-foreground">Writing</a>
        <a href="https://itspatmorgan.com/about" className="transition-colors hover:text-foreground">About</a>
        <ThemeToggle />
      </nav>
    </header>
  );
}

function Hero({ onScatter }: { onScatter: () => void }) {
  const reduced = useReduced();
  return (
    <section className="mx-auto grid w-full max-w-[1136px] items-center gap-6 px-6 pt-4 pb-16 sm:px-8 md:min-h-[min(78svh,760px)] md:grid-cols-[1.15fr_1fr] md:gap-10 lg:px-14">
      {/* The mark lives here, drawn by MaterialMark over a quiet dot field. */}
      <div className={`${styles.dots} relative order-first aspect-square w-full max-w-[360px] md:order-last md:max-w-none`}>
        <div data-mark="hero" className="absolute inset-[6%]" />
        {!reduced && (
          <button type="button" onClick={onScatter} className="absolute inset-0 cursor-crosshair rounded-xl" aria-label="Scatter the mark" title="Scatter the mark" />
        )}
      </div>
      <div>
        <h1 className={`${styles.newsreader} ${styles.balance} text-[3rem] leading-[0.98] font-[340] tracking-[-0.025em] sm:text-[4.25rem] lg:text-[5rem]`}>
          {hero.headlineLead} <em className="font-[300]">{hero.headlineTail}</em>
        </h1>
        <p className="mt-7 max-w-[34rem] text-[1.0625rem] leading-relaxed text-foreground/80">{hero.intro}</p>
        <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-muted-foreground">
          <CurrentWork />
        </p>
      </div>
    </section>
  );
}

function Reel({ mark }: { mark: MutableRefObject<MarkApi | null> }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [turning, setTurning] = useState(false);
  const [round, setRound] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const reduced = useReduced();
  const item = reel[index];
  const copy = work.find(w => w.slug === item.slug)!;

  const go = async (next: number) => {
    if (turning || !stage.current) return;
    const to = (next + reel.length) % reel.length;
    setTurning(true);
    await mark.current?.cover(stage.current, round);
    setIndex(to);
    setRound(n => n + 1);
    window.setTimeout(() => {
      mark.current?.release();
      setTurning(false);
    }, reduced ? 0 : 380);
  };

  // Each work plays for its time, then the next comes in. Paused, it stays.
  useEffect(() => {
    if (!playing || turning) return;
    const id = window.setTimeout(() => void go(index + 1), SLIDE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, turning, index, round]);

  const Scene = item.Scene;
  return (
    <section aria-label="Highlight reel" className="mx-auto w-full max-w-[1136px] px-6 pb-24 sm:px-8 lg:px-14">
      <div className="mb-5 flex items-end justify-between gap-6">
        <div className="flex items-center gap-3">
          <div data-mark="reel" className="size-7 shrink-0" aria-hidden="true" />
          <h2 className="text-base font-semibold tracking-tight">Highlight reel</h2>
        </div>
        <button type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause the reel' : 'Play the reel'} className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
          <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={16} />
        </button>
      </div>

      <div ref={stage} className="relative overflow-hidden rounded-xl border border-foreground/10 bg-card shadow-[0_30px_80px_-40px_rgb(0_0_0/0.35)]">
        <div key={round} className={`cs-page ${item.product} [&_.cs-tour]:!hidden ${styles.reelScene}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
          <FormatContext.Provider value={phone ? SQUARE : WIDE}>
            <Scene />
          </FormatContext.Provider>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
        <div aria-live="polite">
          <p className="font-mono text-xs text-muted-foreground">
            {String(index + 1).padStart(2, '0')} / {String(reel.length).padStart(2, '0')} · {copy.company}
          </p>
          <h3 className={`${styles.newsreader} ${styles.balance} mt-2 max-w-[30ch] text-[1.85rem] leading-[1.08] tracking-[-0.015em] sm:text-[2.2rem]`}>{copy.title}</h3>
          <p className="mt-3 max-w-[38rem] text-[0.9375rem] leading-relaxed text-muted-foreground">{copy.summary}</p>
          <a href={`https://itspatmorgan.com/work/${copy.slug}`} className="mt-4 inline-block text-sm text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-accent">
            Read the case study
          </a>
        </div>
        <ol className="flex gap-2 md:w-[260px] md:flex-col md:gap-3" aria-label="Works in the reel">
          {reel.map((r, i) => {
            const w = work.find(x => x.slug === r.slug)!;
            return (
              <li key={r.slug} className="flex-1">
                <button type="button" onClick={() => i !== index && void go(i)} aria-current={i === index} className="group block w-full text-left">
                  <span className="block h-[2px] overflow-hidden rounded-full bg-foreground/10">
                    <span
                      key={i === index ? round : 'idle'}
                      className={`block h-full bg-foreground ${i === index ? styles.progress : ''} ${i < index ? 'w-full' : 'w-0'}`}
                      style={i === index ? { animationDuration: `${SLIDE_MS}ms`, animationPlayState: playing && !turning ? 'running' : 'paused' } : undefined}
                    />
                  </span>
                  <span className={`mt-2 hidden truncate text-xs transition-colors md:block ${i === index ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>{w.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** The Unknown Arts mark: a U in peach and an open triangle, on its black tile. */
function UAMark() {
  return (
    <svg viewBox="0 0 40 40" className="size-9 shrink-0 rounded-[7px]" aria-hidden="true">
      <rect width="40" height="40" fill="#141311" />
      <path d="M9 12h9v10a4.5 4.5 0 0 1-9 0z" fill="#f1cfb0" />
      <path d="M26.5 12.5 33 27.5H20z" fill="none" stroke="#f1cfb0" strokeWidth="1.3" strokeLinejoin="miter" />
    </svg>
  );
}

function Writing() {
  const dark = useDark();
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <section aria-labelledby="writing" className="mx-auto w-full max-w-[1136px] px-6 pb-24 sm:px-8 lg:px-14">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 id="writing" className="text-base font-semibold tracking-tight">Writing</h2>
        <a href="https://itspatmorgan.com/writing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">View all →</a>
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_1.35fr]">
        <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="group flex flex-col overflow-hidden rounded-xl border border-foreground/10" style={{ backgroundImage: `url(${dark ? paperDark : paperLight})`, backgroundSize: 'cover' }}>
          {/* One of the newsletter's collages, then its wordmark: the serif in small caps, with the UA mark. */}
          <div className="relative aspect-[1232/928] overflow-hidden">
            <img src={stairs} alt="" width={1232} height={928} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div className="px-6 pt-5 pb-6">
            <div className="flex items-center justify-between gap-4">
              <p className={`${styles.newsreader} ${styles.wordmark} text-[1.9rem] leading-none`}>{newsletter.name}</p>
              <UAMark />
            </div>
            <p className="mt-3 max-w-[22rem] text-sm leading-relaxed text-pretty text-muted-foreground">{newsletter.line}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground/80">{newsletter.stats}</p>
          </div>
        </a>
        <ul className="flex flex-col divide-y divide-foreground/10 border-y border-foreground/10">
          {essays.map(e => (
            <li key={e.id}>
              <a href={e.url} target="_blank" rel="noopener" className="group grid grid-cols-[112px_1fr] items-center gap-5 py-4 sm:grid-cols-[168px_1fr]" onPointerEnter={() => setHovered(e.id)} onPointerLeave={() => setHovered(null)} onFocus={() => setHovered(e.id)} onBlur={() => setHovered(null)}>
                {/* The essay's own art from the Pattern Engine: still at rest, in motion while you're on it. */}
                <div className="relative aspect-[1200/630] overflow-hidden rounded-md border border-foreground/10 bg-card">
                  <PatternArt visual={e.visual} motion={hovered === e.id} />
                </div>
                <div>
                  <p className={`${styles.newsreader} text-[1.3rem] leading-[1.15] tracking-[-0.01em] transition-colors group-hover:text-foreground`}>{e.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{e.description}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function End({ children }: { children: ReactNode }) {
  return (
    <footer className="mx-auto w-full max-w-[1136px] px-6 pt-8 pb-16 sm:px-8 lg:px-14">
      <div className="grid items-center gap-8 border-t border-foreground/10 pt-16 md:grid-cols-[1fr_220px]">
        <div>
          <p className={`${styles.newsreader} ${styles.balance} max-w-[18ch] text-[2.4rem] leading-[1.04] tracking-[-0.02em] sm:text-[3.2rem]`}>{closing}</p>
          {children}
        </div>
        <div data-mark="end" className="aspect-square w-[160px] md:w-full" aria-hidden="true" />
      </div>
    </footer>
  );
}

export default function Home() {
  const mark = useRef<MarkApi | null>(null);
  const dark = useDark();
  return (
    <div className="relative min-h-screen bg-background text-foreground" style={{ backgroundImage: `url(${dark ? paperDark : paperLight})`, backgroundSize: 'cover', backgroundAttachment: 'fixed' }}>
      <MaterialMark apiRef={mark} />
      <TopLine />
      <Nav />
      <main>
        <Hero onScatter={() => mark.current?.scatter()} />
        <Reel mark={mark} />
        <Writing />
      </main>
      <End>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a href="mailto:pm@itspatmorgan.com" className="transition-colors hover:text-foreground">Email</a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">LinkedIn</a>
          <a href={social.x} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">X</a>
          <a href={studioUrl} target="_blank" rel="noopener" className="transition-colors hover:text-foreground">Playground ↗</a>
        </div>
      </End>
    </div>
  );
}
