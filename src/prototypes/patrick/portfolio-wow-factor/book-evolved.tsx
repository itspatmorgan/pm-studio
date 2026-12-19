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
import { COLUMNS, Item, link, Section } from './_components/grid';
import { Experiments } from './_components/experiments';
import { Intro } from './_components/intro';
import { CopyPrompt, StudioFeatures } from './_components/my-studio';
import { Portrait } from './_components/portrait';
import { Rua } from './_components/rua';
import { WorkReels } from './_components/work-reels';
import portrait from './assets/about/portrait.jpg';
import styles from './_components/wow.module.css';

// The book, evolved: the homepage as one editorial page, set on a drafting sheet. It opens on who he is, beside a drawing
// that divides as you pass it. Every section then opens with a title block, and everything in it is named on the left
// before it's shown on the right: the work, Design Studio, the experiments made in it, and the writing.

const SITE = 'https://itspatmorgan.com';

/** A framed figure: crop marks at its corners, and it develops as it arrives. */
function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <CropMarks />
      <Develop className="overflow-hidden border border-foreground/15">{children}</Develop>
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
      <div className="relative aspect-square overflow-hidden border border-foreground/20">
        <Art visual={{ pattern: essay.pattern, seed: essay.seed }} motion={on} fps={30} />
      </div>
      <p className={`${styles.newsreader} mt-2.5 text-[14px] leading-snug text-balance transition-colors group-hover:text-muted-foreground`}>{essay.title}</p>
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
    <div ref={root} className={`${styles.paper} relative min-h-screen bg-background text-foreground`}>
      <Nav go={go} />

      <main>
        {/* The hero: the name, what he does now beside his portrait, and the drawing that divides as you scroll. */}
        <section data-part="top">
          <div className={`${measure} pt-16 pb-20 md:pt-28 md:pb-28`}>
            <h1 className={`${serif} -ml-[0.04em] text-[3.5rem] leading-[0.92] font-[360] tracking-[-0.03em] md:text-[clamp(5rem,10.5vw,8.25rem)]`}>Patrick Morgan</h1>
            <p className={`${serif} mt-5 text-[1.375rem] leading-tight text-muted-foreground italic md:mt-8 md:text-[1.75rem]`}>A staff product designer {hero.headlineTail}</p>
            <div className={`${COLUMNS} mt-14 gap-y-12! md:mt-24`}>
              <div className="md:col-span-8">
                <Intro go={go} />
              </div>
              <Frame className="w-40 bg-background max-md:order-first md:col-span-3 md:col-start-10 md:w-auto">
                <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
              </Frame>
            </div>
          </div>
          <Divide />
        </section>

        <Section part="work" title="Work" hatch="diagonal" more={<a href={`${SITE}/work`} className={link}>All work →</a>}>
          <WorkReels />
        </Section>

        {/* Ovid, where the newsletter got its name: a breath between the work for others and the work of his own. */}
        <div className={styles.field}>
        <Item
          name={<span className="text-[1.0625rem] text-muted-foreground">{epigraph.source}</span>}
          figure={
            <blockquote>
              <p className={`${serif} max-w-[22ch] text-[2rem] leading-[1.1] tracking-[-0.015em] italic md:text-[2.75rem]`} lang="la">
                {epigraph.latin}
              </p>
              <p className={`${styles.newsreader} mt-5 text-[1.125rem] text-balance text-muted-foreground`}>{epigraph.english}</p>
            </blockquote>
          }
        />
        </div>

        {/* Design Studio, the open-source tool. The case study of building it at Sublime is up in Work. */}
        <Section part="design-studio" title="Design Studio" hatch="dots" more={<a href={`${SITE}/design-studio`} className={link}>How it works →</a>}>
          <StudioFeatures />
          <Item
            name="Make one of your own"
            figure={
              <div>
                <p className={`${serif} max-w-[24ch] text-[1.75rem] leading-[1.15] tracking-[-0.01em] md:text-[2.125rem]`}>“We have essentially replaced Figma with this at Sublime.”</p>
                <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group mt-5 inline-flex items-center gap-3 text-[13px] leading-tight">
                  <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
                  <span>
                    <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span>
                    <span className="block text-muted-foreground">Product Designer at Sublime</span>
                  </span>
                </a>
              </div>
            }
          >
            Give your coding agent this prompt and it sets one up.
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
              <CopyPrompt />
              <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>
            </div>
          </Item>
        </Section>

        <Section part="experiments" title="Experiments" hatch="grid" more={<a href={STUDIO} className={link}>Open my Design Studio ↗</a>}>
          <Rua />
          <Experiments />
        </Section>

        <Section part="writing" title="Writing" hatch="ruled" more={<a href={`${SITE}/writing`} className={link}>All writing →</a>}>
          <Item
            first
            name={newsletter.name}
            figure={
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-5">
                {essays.map(e => (
                  <Essay key={e.slug} essay={e} />
                ))}
              </div>
            }
          >
            My newsletter on how design, craft and building are changing with AI. 200+ essays, read by 7,700+ people.
            <div className="mt-5">
              <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
                Subscribe
              </a>
            </div>
          </Item>
          <Item
            name="Interviews and features"
            figure={
              <ul>
                {features.map(f => (
                  <li key={f.href} className="border-t border-foreground/20 last:border-b">
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-3.5">
                      <span className={`${serif} text-[1.1875rem] transition-colors group-hover:text-muted-foreground`}>{f.title}</span>
                      <span className="text-[13px] text-muted-foreground">{f.sub}</span>
                    </a>
                  </li>
                ))}
              </ul>
            }
          />
        </Section>
      </main>

      <footer>
        <Section part="contact" title="Contact" hatch="cross">
          <ul className={`${measure} ${styles.newsreader} flex flex-wrap gap-x-10 gap-y-3 py-12 text-[1.625rem] md:py-20`}>
            {elsewhere.map(([name, href]) => (
              <li key={name}>
                <a href={href} className={link}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </Section>
        <div className={`${measure} flex items-center justify-between py-8 text-xs text-muted-foreground`}>
          <span>© {new Date().getFullYear()} Patrick Morgan</span>
          <span>Los Angeles</span>
        </div>
      </footer>
    </div>
  );
}
