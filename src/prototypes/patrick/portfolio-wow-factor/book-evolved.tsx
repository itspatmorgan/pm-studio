/** @studio-id s3yh2yfbmhkyp1nv */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Art } from './_components/art';
import { PixelWaveText, enablePixelHover } from '@/systems/website/components/pixel-wave-text';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { social } from '@/systems/website/components/site-shell';
import { epigraph, hero, newsletter, work, workYears } from './_components/content';
import { demos, TopBar, type Demo } from './_components/chrome';
import { CropMarks, LiveWindow, measure, serif, STUDIO } from './_components/book';
import { Develop } from './_components/develop';
import { Portrait } from './_components/portrait';
import { DemoStage, scrollParent } from './_components/work';
import portrait from './assets/about/portrait.jpg';
import ruaPoster from './assets/live/rua.webp';
import styles from './_components/wow.module.css';

// The book, evolved: the live homepage's content (hero, work, open source, experiments, writing, community, the closing line) set
// in the book's style. One thing at a time, top to bottom, on one vertical rhythm. Frames carry crop marks and
// develop pixel by pixel as they arrive; the essays show as small multiples of their Pattern Engine art; a column
// of pixels on the right says where you are; the closing line answers the pointer in Geist Pixel.

const SITE = 'https://itspatmorgan.com';
// One rhythm for the whole page: every section has the same space above and below, every label the same gap to
// what it names, every caption the same gap to its frame.
const SECTION = 'py-24 md:py-36';
const LABEL_GAP = 'mb-10 md:mb-14';
const CAPTION_GAP = 'mt-5';

/** A framed figure: crop marks at its corners, and it develops as it arrives. */
function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <CropMarks />
      <Develop className="overflow-hidden border border-foreground/15">{children}</Develop>
    </div>
  );
}

/** A section's label: a single pixel, the name, and where to see all of it. */
function Label({ children, href, more }: { children: ReactNode; href?: string; more?: string }) {
  return (
    <div className={`flex items-baseline justify-between ${LABEL_GAP}`}>
      <h2 className={`${styles.newsreader} flex items-baseline gap-2.5 text-[1.125rem] italic`}>
        <span className="inline-block size-[6px] -translate-y-[3px] rounded-[1px] bg-foreground" aria-hidden="true" />
        {children}
      </h2>
      {href && more && (
        <a href={href} className="text-[13px] text-muted-foreground transition-colors hover:text-foreground">
          {more} →
        </a>
      )}
    </div>
  );
}

function Caption({ title, meta, href, action }: { title: string; meta: string; href?: string; action?: string }) {
  return (
    <div className={`${CAPTION_GAP} flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1`}>
      <p className={`${serif} text-[1.1875rem] leading-snug sm:text-[1.3125rem]`}>{title}</p>
      <p className="text-[13px] text-pretty text-muted-foreground">
        {meta}
        {href && action && (
          <>
            {' · '}
            <a href={href} className="text-foreground underline decoration-foreground/25 underline-offset-[3px] transition-colors hover:decoration-foreground">
              {action}
            </a>
          </>
        )}
      </p>
    </div>
  );
}

/** A case study's live demo, as large as the screen allows, with its caption. */
function WorkFigure({ demo }: { demo: Demo }) {
  const w = work.find(x => x.slug === demo.slug)!;
  return (
    <figure className="mx-auto w-full" style={{ maxWidth: 'calc((100svh - 220px) * 1.6667)' }}>
      <Frame>
        <DemoStage demo={demo} />
      </Frame>
      <Caption title={w.title} meta={`${w.company}, ${workYears[w.slug]}`} href={`${SITE}/work/${w.slug}`} action="Case study" />
    </figure>
  );
}

// The writing the homepage features, newest first, each with the art the Pattern Engine draws for it.
const essays = [
  { slug: 'build-a-design-os', title: 'Build a Design OS', date: 'Aug 2026', pattern: 'subdivision', seed: 915 },
  { slug: 'ai-needs-a-plan', title: 'AI Needs a Plan', date: 'Jun 2026', pattern: 'sphere', seed: 997 },
  { slug: 'turn-your-portfolio-into-a-laboratory', title: 'Turn Your Portfolio Into a Laboratory', date: 'May 2026', pattern: 'subdivision', seed: 481 },
  { slug: 'how-i-rebuilt-my-portfolio-with-claude-code', title: 'How I Rebuilt My Portfolio With Claude Code', date: 'May 2026', pattern: 'attractor-3d', seed: 218 },
  { slug: 'prototype-code-is-not-production-code-and-thats-okay', title: 'Prototype Code Is Not Production Code', date: 'Mar 2026', pattern: 'iso-cells', seed: 809 },
  { slug: 'your-instructions-now-run-like-code', title: 'Your Instructions Now Run Like Code', date: 'Feb 2026', pattern: 'attractor', seed: 900 },
  { slug: 'curate-your-context', title: 'Curate Your Context', date: 'Feb 2026', pattern: 'planet', seed: 76 },
  { slug: 'the-rhythm-of-creative-progress', title: 'The Rhythm of Creative Progress', date: 'Nov 2025', pattern: 'cracks', seed: 297 },
] as const;

function Essay({ essay }: { essay: (typeof essays)[number] }) {
  const [on, setOn] = useState(false);
  return (
    <a href={`${SITE}/writing/${essay.slug}`} className="group block" onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
      <div className="relative aspect-square overflow-hidden border border-foreground/15">
        <Art visual={{ pattern: essay.pattern, seed: essay.seed }} motion={on} fps={30} />
      </div>
      <p className={`${styles.newsreader} mt-3 text-[15px] leading-snug text-balance transition-colors group-hover:text-muted-foreground`}>{essay.title}</p>
      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{essay.date}</p>
    </a>
  );
}

const photos = [
  { src: `${SITE}/images/community/patio-selfie.jpg`, alt: 'A small creative gathering around a patio table.', position: 'object-[8%_50%]' },
  { src: `${SITE}/images/community/backyard-host.jpg`, alt: 'A backyard conversation circle at a creative community gathering.', position: 'object-[6%_50%]' },
  { src: `${SITE}/images/community/night-gathering.jpg`, alt: 'An evening gathering of creative professionals in Los Angeles.', position: 'object-[50%_48%]' },
  { src: `${SITE}/images/community/park-group-selfie.jpg`, alt: 'A group selfie from an LA creative picnic.', position: 'object-[58%_50%]' },
];

const commendation = {
  name: 'Michael Riddering',
  role: 'Founder @ Dive Club',
  image: `${SITE}/images/profiles/michael.avif`,
  quote: "You're definitely in my top ~3 writers bucket right now. Genuinely look forward to everything you post and the quality is consistently top-notch.",
};

const sections = [
  { id: 'top', name: 'Patrick Morgan' },
  { id: 'work', name: 'Work' },
  { id: 'open-source', name: 'Open source' },
  { id: 'experiments', name: 'Experiments' },
  { id: 'writing', name: 'Writing' },
  { id: 'community', name: 'Community' },
  { id: 'closing', name: 'Get in touch' },
];

/** Where you are: a column of pixels at the right edge, one for each part of the page, the current one filled. */
function Pixels({ root, go }: { root: RefObject<HTMLDivElement | null>; go: (id: string) => void }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const parts = sections.map(s => el.querySelector<HTMLElement>(`[data-part="${s.id}"]`)).filter((x): x is HTMLElement => !!x);
    const scroller = scrollParent(el);
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let i = 0;
      parts.forEach((p, n) => {
        if (p.getBoundingClientRect().top <= mid) i = n;
      });
      setAt(i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [root]);
  return (
    <nav aria-label="Sections" className="fixed top-1/2 right-5 z-20 hidden -translate-y-1/2 flex-col items-end gap-[6px] lg:flex">
      {sections.map((s, i) => (
        <button key={s.id} type="button" onClick={() => go(s.id)} className="group flex items-center gap-3 py-[1px]" aria-label={s.name} aria-current={i === at ? 'true' : undefined}>
          <span className={`${styles.newsreader} text-[12px] text-muted-foreground italic opacity-0 transition-opacity group-hover:opacity-100`}>{s.name}</span>
          <span className={`block size-[7px] rounded-[1px] transition-colors duration-300 ${i === at ? 'bg-foreground' : 'bg-foreground/15 group-hover:bg-foreground/40'}`} />
        </button>
      ))}
    </nav>
  );
}

// What people should know, in the order the page shows it: each name goes to its section.
function Intro({ go }: { go: (id: string) => void }) {
  // A name keeps the punctuation after it, and never splits across lines.
  const to = (id: string, name: string, after: string) => (
    <span className="whitespace-nowrap">
      <button type="button" onClick={() => go(id)} className="cursor-pointer underline decoration-foreground/25 decoration-1 underline-offset-[5px] transition-colors hover:decoration-foreground">
        {name}
      </button>
      {after}
    </span>
  );
  return (
    <div className={`${styles.newsreader} mt-10 max-w-[34rem] space-y-4 text-[1.3125rem] leading-[1.45] text-balance md:mt-12 lg:text-[1.4375rem]`}>
      <p>I'm a product designer working on agentic email security at {to('work', 'Sublime', '.')}</p>
      <p>
        I'm also building {to('open-source', 'Design Studio', ',')} an <span className="whitespace-nowrap">open-source</span> prototyping environment, making {to('experiments', 'experiments', ',')} and writing my newsletter, {to('writing', 'Unknown Arts', '.')}
      </p>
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
    <button type="button" onClick={() => setAt(n => n + 1)} className="relative block aspect-[16/10] w-full cursor-pointer" aria-label={`${drawing.name}, seed ${seed}. Draw another`}>
      <Art visual={{ pattern: drawing.pattern, seed }} fps={30} />
      <span className="absolute bottom-4 left-4 bg-background/85 px-2 py-1 font-mono text-[11px] text-muted-foreground sm:bottom-5 sm:left-5">
        {drawing.name}, seed {seed}
      </span>
      <span className="absolute right-4 bottom-4 rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm sm:right-5 sm:bottom-5">Draw another →</span>
    </button>
  );
}

function Closing() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? enablePixelHover(ref.current) : undefined), []);
  return <PixelWaveText ref={ref} as="p" text="Let's craft a better future, together." initialSans className="text-[2rem] leading-tight font-medium tracking-tight sm:text-[2.6rem]" />;
}

export default function BookEvolved() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [sublime, studio, query, expansion] = demos;
  const go = (id: string) => root.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  return (
    <div ref={root} className="relative min-h-screen bg-background text-foreground">
      <TopBar className={`${measure} py-5`} />

      <main>
        {/* The hero: the name, what he does now beside his portrait, and the subdivision drawing. */}
        <section data-part="top" className={`${measure} pt-14 pb-24 md:pt-20 md:pb-36`}>
          <div className="grid gap-y-10 md:grid-cols-[minmax(0,1fr)_clamp(220px,26vw,300px)] md:items-end md:gap-x-10 lg:gap-x-14">
            <div>
              <h1 className={`${serif} text-[3.25rem] leading-[0.95] font-[360] tracking-[-0.025em] md:text-[clamp(3.25rem,7vw,5.5rem)]`}>Patrick Morgan</h1>
              <p className={`${serif} mt-3 text-[1.5rem] text-muted-foreground italic sm:text-[2rem]`}>A designer {hero.headlineTail}</p>
              <Intro go={go} />
            </div>
            <Frame className="order-first w-44 md:order-none md:w-auto">
              <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
            </Frame>
          </div>
          <Frame className="mt-14 md:mt-20">
            <div className="relative aspect-[16/9] sm:aspect-[16/7]">
              <Art visual={{ pattern: 'subdivision', seed: 31 }} fps={30} />
            </div>
          </Frame>
        </section>

        {/* Work: the professional projects, one at a time, each the product itself. */}
        <section data-part="work" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/work`} more="All work">
            Work
          </Label>
          <div className="flex flex-col gap-24 md:gap-36">
            <WorkFigure demo={sublime} />
            <WorkFigure demo={query} />
            <WorkFigure demo={expansion} />
          </div>
        </section>

        {/* Open source: Design Studio. */}
        <section data-part="open-source" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/design-studio`} more="Design Studio">
            Open source
          </Label>
          <WorkFigure demo={studio} />
        </section>

        {/* Experiments: Rua dos Azulejos, live, to step into, and the Pattern Engine, to draw with. */}
        <section data-part="experiments" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/studio`} more="Studio feed">
            Experiments
          </Label>
          <div className="flex flex-col gap-24 md:gap-36">
            <figure className="mx-auto w-full" style={{ maxWidth: 'calc((100svh - 220px) * 1.6)' }}>
              <LiveWindow src={`${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6`} poster={ruaPoster} label="Rua dos Azulejos, live" enter="Walk the street" />
              <Caption title="Rua dos Azulejos" meta="A street in Lisbon where every house wears a different Portuguese tile tradition" />
            </figure>
            <figure className="mx-auto w-full" style={{ maxWidth: 'calc((100svh - 220px) * 1.6)' }}>
              <Frame>
                <PatternPlay />
              </Frame>
              <Caption title="Pattern Engine" meta="It draws the art for every Unknown Arts essay" href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3`} action="Open it" />
            </figure>
          </div>
        </section>

        {/* Writing: the newsletter's line from Ovid, then the essays as small multiples of their art. */}
        <section data-part="writing" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/writing`} more="All writing">
            Writing
          </Label>
          <div className="mx-auto max-w-[44rem] py-8 text-center md:py-14">
            <p className={`${serif} text-[1.75rem] leading-[1.12] italic sm:text-[2.5rem]`} lang="la">
              {epigraph.latin}
            </p>
            <p className={`${styles.newsreader} mt-4 text-[1.0625rem] text-muted-foreground`}>
              {epigraph.english} <span className="font-mono text-[11px]">{epigraph.source}</span>
            </p>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10 md:mt-24">
            {essays.map(e => (
              <Essay key={e.slug} essay={e} />
            ))}
          </div>
          <p className={`${CAPTION_GAP} md:mt-10 text-[13px] text-balance text-muted-foreground`}>
            From{' '}
            <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={`${styles.newsreader} ${styles.wordmark} text-[15px] text-foreground`}>
              {newsletter.name}
            </a>
            , {newsletter.stats}.
          </p>
        </section>

        {/* Community: four gatherings, and one person's words. */}
        <section data-part="community" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/community`} more="Community">
            Community
          </Label>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4 lg:gap-6">
            {photos.map(p => (
              <Frame key={p.src}>
                <img src={p.src} alt={p.alt} loading="lazy" className={`block aspect-[4/3] w-full object-cover ${p.position}`} />
              </Frame>
            ))}
          </div>
          <blockquote className="mx-auto mt-20 max-w-[40rem] text-center md:mt-28">
            <p className={`${serif} text-[1.5rem] leading-[1.3] sm:text-[1.875rem]`}>“{commendation.quote}”</p>
            <footer className="mt-6 inline-flex items-center gap-3 text-left">
              <img src={commendation.image} alt="" className="size-8 rounded-full object-cover" loading="lazy" />
              <span className="text-[13px] leading-tight">
                {commendation.name}
                <span className="block text-muted-foreground">{commendation.role}</span>
              </span>
            </footer>
          </blockquote>
        </section>

        {/* The closing line, in pixel type near the pointer, and how to reach him. */}
        <section data-part="closing" className={`${measure} ${SECTION} text-center`}>
          <Closing />
          <div className="mt-8 flex justify-center gap-8 text-[14px] text-muted-foreground">
            <a href="mailto:pm@itspatmorgan.com" className="transition-colors hover:text-foreground">Email</a>
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">LinkedIn</a>
            <a href={social.x} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">X</a>
          </div>
        </section>
      </main>

      <footer className={`${measure} flex items-center justify-between border-t border-foreground/10 py-6 text-xs text-muted-foreground`}>
        <span>© {new Date().getFullYear()} Patrick Morgan</span>
        <span className="font-mono text-[11px]">Los Angeles</span>
      </footer>

      <Pixels root={root} go={go} />
    </div>
  );
}
