/** @studio-id s3yh2yfbmhkyp1nv */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { social } from '@/systems/website/components/site-shell';
import { Art } from './_components/art';
import { epigraph, features, hero, newsletter, roles } from './_components/content';
import { Nav } from './_components/nav';
import { CropMarks, measure, serif, STUDIO } from './_components/book';
import { Develop } from './_components/develop';
import { Divide } from './_components/divide';
import { Experiments } from './_components/experiments';
import { Intro } from './_components/intro';
import { CopyPrompt, MyStudio } from './_components/my-studio';
import { Portrait } from './_components/portrait';
import { scrollParent } from './_components/work';
import { WorkReels } from './_components/work-reels';
import portrait from './assets/about/portrait.jpg';
import styles from './_components/wow.module.css';

// The book, evolved: the homepage as one editorial page. It opens on who he is, and a drawing that divides as you
// scroll. Then the work turns the page on its side: one reel per project, each telling its whole case study. Ovid
// clears the air before Design Studio, where his own studio runs live, the experiments he made in it follow, and you can
// make one too. Writing and community close. Frames carry crop marks; a column of pixels on the right says where you are.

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

const photos = [
  { src: `${SITE}/images/community/patio-selfie.jpg`, alt: 'A small creative gathering around a patio table.', position: 'object-[8%_50%]' },
  { src: `${SITE}/images/community/backyard-host.jpg`, alt: 'A backyard conversation circle at a creative community gathering.', position: 'object-[6%_50%]' },
  { src: `${SITE}/images/community/night-gathering.jpg`, alt: 'An evening gathering of creative professionals in Los Angeles.', position: 'object-[50%_48%]' },
  { src: `${SITE}/images/community/park-group-selfie.jpg`, alt: 'A group selfie from an LA creative picnic.', position: 'object-[58%_50%]' },
];

function Photo({ at, className }: { at: number; className: string }) {
  const p = photos[at];
  return (
    <div className={`relative overflow-hidden border border-foreground/15 ${className}`}>
      <img src={p.src} alt={p.alt} loading="lazy" className={`absolute inset-0 size-full object-cover ${p.position}`} />
    </div>
  );
}

const elsewhere = [
  ['Email', 'mailto:pm@itspatmorgan.com'],
  ['LinkedIn', social.linkedin],
  ['X', social.x],
  ['GitHub', social.github],
  ['Substack', social.newsletter],
] as const;

const words = [
  {
    name: 'Michael Riddering',
    role: 'Founder @ Dive Club',
    image: `${SITE}/images/profiles/michael.avif`,
    quote: "You're definitely in my top ~3 writers bucket right now.",
  },
  {
    name: 'David Hoang',
    role: 'VP Design @ Atlassian',
    image: `${SITE}/images/profiles/david.avif`,
    quote: "I've learned so much!",
  },
];

function Words({ from, className = '' }: { from: (typeof words)[number]; className?: string }) {
  return (
    <blockquote className={`flex flex-col justify-center ${className}`}>
      <p className={`${serif} text-[1.5rem] leading-[1.3] sm:text-[2.25rem] sm:leading-[1.15]`}>“{from.quote}”</p>
      <footer className="mt-6 inline-flex items-center gap-3">
        <img src={from.image} alt="" className="size-8 rounded-full object-cover" loading="lazy" />
        <span className="text-[13px] leading-tight">
          {from.name}
          <span className="block text-muted-foreground">{from.role}</span>
        </span>
      </footer>
    </blockquote>
  );
}

const sections = [
  { id: 'top', name: 'Patrick Morgan' },
  { id: 'work', name: 'Work' },
  { id: 'experience', name: 'Experience' },
  { id: 'design-studio', name: 'Design Studio' },
  { id: 'experiments', name: 'Experiments' },
  { id: 'writing', name: 'Writing' },
  { id: 'community', name: 'Community' },
  { id: 'contact', name: 'Contact' },
];

/** Where you are: a column of pixels at the right edge, one for each part of the page, the current one filled. It
 * steps aside for Work, which runs off that edge and has its own index. */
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
      // The last part is shorter than the screen, so the end of the page is its turn.
      const end = scroller instanceof Element ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop : document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setAt(end < 4 ? parts.length - 1 : i);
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
    <nav aria-label="Sections" inert={sections[at].id === 'work'} className={`fixed top-1/2 right-5 z-20 hidden -translate-y-1/2 flex-col items-end gap-[6px] transition-opacity duration-300 lg:flex ${sections[at].id === 'work' ? 'opacity-0' : ''}`}>
      {sections.map((s, i) => (
        <button key={s.id} type="button" onClick={() => go(s.id)} className="group flex items-center gap-3 py-[1px]" aria-label={s.name} aria-current={i === at ? 'true' : undefined}>
          <span className={`${styles.newsreader} text-[12px] text-muted-foreground italic opacity-0 transition-opacity group-hover:opacity-100`}>{s.name}</span>
          <span className={`block size-[7px] rounded-[1px] transition-colors duration-300 ${i === at ? 'bg-foreground' : 'bg-foreground/15 group-hover:bg-foreground/40'}`} />
        </button>
      ))}
    </nav>
  );
}

export default function BookEvolved() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const go = (id: string) => root.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  return (
    <div ref={root} className="relative min-h-screen bg-background text-foreground">
      <Nav />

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
            <Frame className="order-first w-44 md:order-none md:w-auto">
              <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
            </Frame>
          </div>
          </div>
          <Divide />
        </section>

        {/* Work: the professional projects, sideways, one reel each. */}
        <section data-part="work" className="pt-24 md:pt-36">
          <WorkReels allWork={`${SITE}/work`} />
        </section>

        {/* The path here: every role, newest first. */}
        <section data-part="experience" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/about`} more="About">
            Experience
          </Label>
          <ol className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {roles.map(job => (
              <li key={job.company} className="border-t border-foreground/15 pt-4">
                <p className="font-mono text-[11px] text-muted-foreground">{job.years.replace('–', ' to ').replace('Now', 'now')}</p>
                <p className={`${serif} mt-3 text-[1.3125rem] leading-tight`}>{job.company.split(' / ')[0]}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{job.role}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Ovid, where the newsletter got its name: a breath between the work for others and the work of his own. */}
        <section aria-label="Epigraph" className={`${measure} pt-8 pb-28 text-center md:pt-10 md:pb-40`}>
          <p className={`${serif} mx-auto max-w-[20ch] text-[2.125rem] leading-[1.06] tracking-[-0.015em] italic md:text-[clamp(2.75rem,5vw,4.25rem)]`} lang="la">
            {epigraph.latin}
          </p>
          <p className={`${styles.newsreader} mt-8 text-[1.125rem] text-balance text-muted-foreground`}>{epigraph.english}</p>
          <p className="mt-2 text-[13px] text-muted-foreground">{epigraph.source}</p>
        </section>

        {/* Design Studio, the open-source tool, told by use. One room, in four steps: the tool, his own studio running
            live, what he has made in it, and how to make yours. The case study of building it at Sublime is up in Work. */}
        <div className="border-y border-foreground/15 bg-foreground/[0.035]">
          <section data-part="design-studio" className={`${measure} ${SECTION}`}>
            <Label href={`${SITE}/design-studio`} more="About Design Studio">
              Design Studio
            </Label>
            <Lead title="I built the tool I make things with">
              Made for Sublime's product team. Now open source. This one is mine, live.
            </Lead>
            <div className="mt-14 md:mt-20">
              <MyStudio />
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
          </section>

          <section data-part="experiments" className={`${measure} pb-24 md:pb-36`}>
            <Label href={`${STUDIO}/prototypes`} more="Everything in my studio">
              Experiments
            </Label>
            <h3 className={`${HEADING} mb-14 md:mb-20`}>Made in my studio</h3>
            <Experiments />
          </section>

          <section data-part="yours" className={`${measure} pb-24 md:pb-32`}>
            <div className="grid gap-x-14 gap-y-6 border-t border-foreground/15 pt-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div>
                <h3 className={`${serif} text-[2rem] leading-[1.08] tracking-[-0.015em] md:text-[2.75rem]`}>Make a studio of your own</h3>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4 text-[14px]">
                <CopyPrompt />
                <a href={`${SITE}/design-studio`} className={LINK}>How it works</a>
                <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={LINK}>GitHub</a>
              </div>
            </div>
          </section>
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
        </section>

        {/* Community: the gatherings as one spread, with someone's words in it, then the conversations. */}
        <section data-part="community" className={`${measure} ${SECTION}`}>
          <Label href={`${SITE}/community`} more="Community">
            Community
          </Label>
          <p className={`${HEADING} mb-14 max-w-[14ch] md:mb-20`}>Showing up for people who make things</p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
            <Photo at={0} className="col-span-2 aspect-[4/3] md:col-span-7" />
            <Words from={words[0]} className="col-span-2 py-8 md:col-span-5 md:px-6 md:py-0" />
            <Photo at={1} className="aspect-[4/5] md:col-span-3" />
            <Photo at={2} className="aspect-[4/5] md:col-span-3" />
            <Photo at={3} className="col-span-2 aspect-[4/3] md:col-span-6 md:aspect-auto" />
          </div>
          <div className="mt-14 grid gap-x-14 gap-y-12 md:mt-20 md:grid-cols-2 md:items-center">
          <Words from={words[1]} />
          <ul>
            {features.map(f => (
              <li key={f.href} className="border-t border-foreground/15 last:border-b">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-4">
                  <span className={`${serif} text-[1.3125rem] transition-colors group-hover:text-muted-foreground`}>{f.title}</span>
                  <span className="text-[13px] text-muted-foreground">{f.sub}</span>
                </a>
              </li>
            ))}
          </ul>
          </div>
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
          <span className="font-mono text-[11px]">Los Angeles</span>
        </div>
      </footer>

      <Pixels root={root} go={go} />
    </div>
  );
}
