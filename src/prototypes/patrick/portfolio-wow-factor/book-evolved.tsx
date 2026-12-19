/** @studio-id s3yh2yfbmhkyp1nv */
import { useRef, useState, type ReactNode } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { social } from '@/systems/website/components/site-shell';
import { Art } from './_components/art';
import { epigraph, features, hero, newsletter } from './_components/content';
import { Nav } from './_components/nav';
import { CropMarks, measure, serif, STUDIO } from './_components/book';
import { Develop } from './_components/develop';
import { Divide } from './_components/divide';
import { Experiments } from './_components/experiments';
import { Intro } from './_components/intro';
import { CopyPrompt, StudioTour } from './_components/my-studio';
import { Portrait } from './_components/portrait';
import { Rua } from './_components/rua';
import { WorkReels } from './_components/work-reels';
import portrait from './assets/about/portrait.jpg';
import styles from './_components/wow.module.css';

// The book, evolved: the homepage as one editorial page. It opens on who he is, and a drawing that divides as you
// scroll. Then the work, one large picture per project. Ovid clears the air before Design Studio, shown by a guided
// clip, and the street he made in it, told with its own art. Writing closes. One pixel says where you are, in the nav.

const SITE = 'https://itspatmorgan.com';
// One rhythm for the whole page: every section has the same space above and below, every label the same gap to
// what it names, every caption the same gap to its frame.
const SECTION = 'py-24 md:py-36';
const LABEL_GAP = 'mb-10 md:mb-14';
const CAPTION_GAP = 'mt-5';
const LINK = 'underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground';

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

const HEADING = `${serif} text-[2.75rem] leading-[0.98] tracking-[-0.02em] md:text-[clamp(3.25rem,6.4vw,5rem)]`;

/** A chapter's opening: a large heading, with what it's about beside it. */
function Lead({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-14 gap-y-6 md:grid-cols-[minmax(0,1fr)_20rem] md:items-end">
      <h3 className={`${HEADING} max-w-[12ch]`}>{title}</h3>
      <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">{children}</p>
    </div>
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

const elsewhere = [
  ['Email', 'mailto:pm@itspatmorgan.com'],
  ['LinkedIn', social.linkedin],
  ['X', social.x],
  ['GitHub', social.github],
  ['Substack', social.newsletter],
] as const;

export default function BookEvolved() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const go = (id: string) => root.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  return (
    <div ref={root} className="relative min-h-screen bg-background text-foreground">
      <Nav go={go} />

      <main>
        {/* The hero: the name, what he does now beside his portrait, and the drawing that divides as you scroll. */}
        <section data-part="top">
          <div className={`${measure} pt-14 pb-14 md:pt-20 md:pb-20`}>
          <div className="grid gap-y-10 md:grid-cols-[minmax(0,1fr)_clamp(220px,26vw,300px)] md:items-end md:gap-x-10 lg:gap-x-14">
            <div>
              <h1 className={`${serif} text-[3.25rem] leading-[0.95] font-[360] tracking-[-0.025em] md:text-[clamp(3.25rem,7vw,5.5rem)]`}>Patrick Morgan</h1>
              <p className={`${serif} mt-3 text-[1.5rem] text-muted-foreground italic sm:text-[2rem]`}>A staff product designer {hero.headlineTail}</p>
              <Intro go={go} />
            </div>
            <Frame className={`${styles.lift} order-first w-44 bg-background md:order-none md:w-auto`}>
              <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
            </Frame>
          </div>
          </div>
          <Divide />
        </section>

        {/* Work: the professional projects, one large picture each. */}
        <section data-part="work" className={SECTION}>
          <div className={measure}>
            <Label href={`${SITE}/work`} more="All work">
              Work
            </Label>
          </div>
          <WorkReels />
        </section>

        {/* Ovid, where the newsletter got its name: a breath between the work for others and the work of his own. */}
        <div>
        <section aria-label="Epigraph" className={`${measure} sticky top-[18svh] pt-8 pb-28 text-center md:pt-10 md:pb-40`}>
          <p className={`${serif} mx-auto max-w-[20ch] text-[2.125rem] leading-[1.06] tracking-[-0.015em] italic md:text-[clamp(2.75rem,5vw,4.25rem)]`} lang="la">
            {epigraph.latin}
          </p>
          <p className={`${styles.newsreader} mt-8 text-[1.125rem] text-balance text-muted-foreground`}>{epigraph.english}</p>
          <p className="mt-2 text-[13px] text-muted-foreground">{epigraph.source}</p>
        </section>

        {/* Design Studio, the open-source tool: what it is, a tour of his own, and how to get one. Then what he has made
            in it. The sheet slides over Ovid like the next page in a pile. The case study of building it at Sublime is up in Work. */}
        <div className={`${styles.sheet} relative z-10 border-y border-foreground/15`}>
          <section data-part="design-studio" className={`${measure} ${SECTION}`}>
            <Label href={`${SITE}/design-studio`} more="About Design Studio">
              Design Studio
            </Label>
            <Lead title="An open source studio for designing with AI">
              I built it so Sublime's product team could prototype in code. It's also where I make all my experiments.
            </Lead>
            <div className="mt-14 md:mt-20">
              <StudioTour />
            </div>
            <blockquote className="mt-16 grid gap-x-14 gap-y-5 md:mt-24 md:grid-cols-[minmax(0,1fr)_20rem] md:items-end">
              <p className={`${serif} max-w-[20ch] text-[2rem] leading-[1.08] tracking-[-0.015em] md:text-[2.75rem]`}>“We have essentially replaced Figma with this at Sublime.”</p>
              <footer className="flex items-center gap-3 text-[13px] leading-tight">
                <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
                <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group">
                  <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span>
                  <span className="block text-muted-foreground">Product Designer at Sublime</span>
                </a>
              </footer>
            </blockquote>
            <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-foreground/15 pt-8 text-[14px] md:mt-24">
              <p className={`${serif} mr-auto text-[1.5rem] leading-tight`}>Make a studio of your own</p>
              <CopyPrompt />
              <a href={`${SITE}/design-studio`} className={LINK}>How it works</a>
              <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={LINK}>GitHub</a>
            </div>
          </section>

          <section data-part="experiments" className="pb-24 md:pb-36">
            <div className={measure}>
              <Label href={STUDIO} more="Visit my studio">
                Experiments
              </Label>
            </div>
            <Rua heading={`${HEADING} max-w-[12ch]`} />
            <div className={`${measure} mt-20 md:mt-32`}>
              <Experiments />
            </div>
          </section>
        </div>
        </div>

        {/* Writing: the essays as small multiples of their art. */}
        <section data-part="writing" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/writing`} more="All writing">
            Writing
          </Label>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10">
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
          {/* The conversations: where people have had him on to talk about it. */}
          <ul className="mt-16 md:mt-24">
            {features.map(f => (
              <li key={f.href} className="border-t border-foreground/15 last:border-b">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-4">
                  <span className={`${serif} text-[1.3125rem] transition-colors group-hover:text-muted-foreground`}>{f.title}</span>
                  <span className="text-[13px] text-muted-foreground">{f.sub}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* Where else to find him, set large: the last thing on the page is a way to reach him. */}
      <footer data-part="contact" className={`${measure} pt-24 pb-10 md:pt-36`}>
        <Label>Contact</Label>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 md:justify-between">
          {elsewhere.map(([name, href]) => (
            <li key={name}>
              <a href={href} className={`${serif} text-[2.25rem] leading-[1.1] tracking-[-0.02em] transition-colors hover:text-muted-foreground md:text-[clamp(2.25rem,4.4vw,3.5rem)]`}>
                {name}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-20 flex items-center justify-between text-xs text-muted-foreground md:mt-28">
          <span>© {new Date().getFullYear()} Patrick Morgan</span>
          {/* The end mark, as a magazine closes a story. */}
          <span className="flex items-center gap-2.5 font-mono text-[11px]">
            Los Angeles <span aria-hidden="true" className="size-[6px] rounded-[1px] bg-foreground" />
          </span>
        </div>
      </footer>

    </div>
  );
}
