/** @studio-id s3yh2yfbmhkyp1nv */
import { useRef, useState } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { social } from '@/systems/website/components/site-shell';
import { Art } from './_components/art';
import { epigraph, features, hero, newsletter } from './_components/content';
import { Nav } from './_components/nav';
import { measure, serif, STUDIO } from './_components/book';
import { Divide } from './_components/divide';
import { COLUMNS, Item, link, Out, Section } from './_components/grid';
import { Experiments } from './_components/experiments';
import { Intro } from './_components/intro';
import { DesignStudio } from './_components/my-studio';
import { Portrait } from './_components/portrait';
import { Work } from './_components/projects';
import { Rua } from './_components/rua';
import portrait from './assets/about/portrait.jpg';
import styles from './_components/wow.module.css';

// The book, evolved: the homepage as one editorial page, set on a drafting sheet. It opens on who he is, beside a drawing
// that divides as you pass it, and the line from Ovid that named his newsletter. Every section then opens with a title block, and everything in it is named on the left
// before it's shown on the right: the work, Design Studio, the projects that are all his own, and the writing.

const SITE = 'https://itspatmorgan.com';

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
          <div className={styles.sheet}>
            <div className={`${measure} pt-14 pb-16 md:pt-24 md:pb-24`}>
              <h1 className={`${serif} -ml-[0.03em] text-[2.75rem] leading-none font-[380] tracking-[-0.025em] md:text-[4.5rem]`}>Patrick Morgan</h1>
              <p className={`${serif} mt-3 text-[1.25rem] leading-tight text-muted-foreground italic md:mt-4 md:text-[1.625rem]`}>A staff product designer {hero.headlineTail}</p>
              <div className={`${COLUMNS} mt-10 gap-y-10! md:mt-16`}>
                <div className="md:col-span-8">
                  <Intro go={go} />
                </div>
                <div className="w-40 border border-foreground/15 bg-background max-md:order-first md:col-span-3 md:col-start-10 md:w-auto">
                  <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
                </div>
              </div>
            </div>
          </div>
          <Divide />
          {/* The line that gave the newsletter its name, between who he is and what he's made. */}
          <div className={`${styles.field} mt-20 md:mt-36`}>
            <blockquote className={measure}>
              <p className={`${serif} max-w-[24ch] text-[2rem] leading-[1.1] tracking-[-0.015em] italic md:text-[2.75rem]`}>{epigraph.english}</p>
              <footer className="mt-4 text-[14px] text-muted-foreground">{epigraph.source}</footer>
            </blockquote>
          </div>
        </section>

        <Section part="work" title="Work" hatch="diagonal" more={{ label: 'All work', href: `${SITE}/work` }}>
          <Work />
        </Section>

        {/* Design Studio, the open-source project. Building it at Sublime is in Work. */}
        <Section part="design-studio" title="Design Studio" hatch="dots">
          <DesignStudio />
        </Section>

        <Section part="projects" title="Independent projects" hatch="grid" more={{ label: 'All projects', href: STUDIO }}>
          <Rua />
          <Experiments />
        </Section>

        <Section part="writing" title="Writing" hatch="ruled" more={{ label: 'All writing', href: `${SITE}/writing` }}>
          <Item
            first
            name={newsletter.name}
            action={
              <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
                Subscribe
                <Out />
              </a>
            }
            figure={
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-5">
                {essays.map(e => (
                  <Essay key={e.slug} essay={e} />
                ))}
              </div>
            }
          >
            My newsletter on how design, craft and building are changing with AI. 200+ essays, read by 7,700+ people.
          </Item>
          <Item
            name="Interviews and features"
            figure={
              <ul>
                {features.map(f => (
                  <li key={f.href} className="border-t border-foreground/20 last:border-b">
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-3.5">
                      <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                        <span className={`${serif} text-[1.1875rem] transition-colors group-hover:text-muted-foreground`}>{f.title}</span>
                        <span className="text-[13px] text-muted-foreground">{f.sub}</span>
                      </span>
                      <Out size={16} className="text-muted-foreground transition-colors group-hover:text-foreground" />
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
          <ul className={`${measure} ${styles.newsreader} mt-12 flex flex-wrap gap-x-10 gap-y-3 text-[1.625rem] md:mt-20`}>
            {elsewhere.map(([name, href]) => (
              <li key={name}>
                {href.startsWith('mailto:') ? (
                  <a href={href} className={link}>
                    {name}
                  </a>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5">
                    <span className={link}>{name}</span>
                    <Out size={18} className="text-muted-foreground transition-colors group-hover:text-foreground" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
        <div className={`${measure} mt-16 flex items-center justify-between py-8 md:mt-28 text-xs text-muted-foreground`}>
          <span>© {new Date().getFullYear()} Patrick Morgan</span>
          <span>Los Angeles</span>
        </div>
      </footer>
    </div>
  );
}
