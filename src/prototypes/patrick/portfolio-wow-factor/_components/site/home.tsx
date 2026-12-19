import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import portrait from '../../assets/about/portrait.jpg';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import { serif } from '../book';
import { Divide } from '../divide';
import { Out, type Hatch } from '../grid';
import { useInk } from '../inks';
import { Knoll } from '../knoll';
import { clock, lightAt, skyAt } from '../living/figures';
import { Portrait } from '../portrait';
import { Sheet } from '../stage/guide';
import { Block, Cast } from '../stage/hatch';
import { principles } from '../stage/principles';
import { dotsOf, ReadingRoom } from '../stage/scenes';
import wow from '../wow.module.css';
import { useCtl, useStage, wide } from './shell';
import styles from './site.module.css';

// The home page: who he is at full size beside his portrait, then each part of what he does, opened by a title block and led by the
// biggest picture it has. Everything says its point in large type before it says anything else.

export const statement = `${serif} font-[380] tracking-[-0.03em] text-balance`;
const large = `${statement} text-[2.75rem] leading-[0.98] lg:text-[clamp(3.25rem,5.4vw,5.25rem)]`;
export const way = 'underline decoration-foreground/30 underline-offset-[6px] transition-colors hover:decoration-(--mark) group-hover:decoration-(--mark) decoration-2';
const gap = 'mt-24 lg:mt-40';

function Hero() {
  const parts = [
    ['Sublime Security', 'I design AI agents that stop email attacks.', '#work'],
    ['Design Studio', 'I built an open-source prototyping tool.', '#design-studio'],
    ['Projects', 'I design and build my own products.', '#projects'],
    ['Unknown Arts', 'I write about design and AI for 7,700+ readers.', '#writing'],
  ];
  return (
    <section>
      <div className={`${wide} grid items-end gap-x-14 gap-y-10 pt-8 pb-12 lg:grid-cols-12 lg:pt-14 lg:pb-16`}>
        <div className="lg:col-span-8">
          <h1 className={`${statement} -ml-[0.04em] text-[clamp(2.875rem,13vw,4.25rem)] leading-[0.93] tracking-[-0.038em] lg:text-[clamp(4.5rem,6.5vw,6.5rem)]`}>Patrick Morgan is a staff product designer who builds</h1>
        </div>
        <div className="relative max-lg:order-first max-lg:w-[44%] lg:col-span-4">
          <Cast hatch="cross" />
          <div className={`${styles.gold} ${styles.plate} relative border border-(--pen)`}>
            <Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" />
          </div>
        </div>
      </div>
      <nav aria-label="On this page" className={wide}>
        <ul className="grid border-t border-foreground/25 sm:grid-cols-2 lg:grid-cols-4">
          {parts.map(([name, says, to]) => (
            <li key={name} className="border-foreground/25 max-lg:border-b lg:border-l lg:first:border-l-0">
              <button type="button" onClick={() => document.querySelector(to)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className="group flex h-full w-full cursor-pointer flex-col py-5 text-left lg:px-6 lg:py-7">
                <span className={`${serif} block text-[1.375rem] leading-tight`}><span className={way}>{name}</span></span>
                <span className="mt-2 block max-w-[30ch] text-[15px] leading-snug text-pretty text-muted-foreground">{says}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <Divide wide />
    </section>
  );
}

function Part({ id, title, hatch, side, children }: { id: string; title: string; hatch: Hatch; side?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 pt-24 lg:pt-40">
      <div className={wide}>
        <Block as="h2" hatch={hatch} title={title} side={side} />
      </div>
      {children}
    </section>
  );
}

/** A case study's own card, playing as it arrives. */
export function Card({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dispatchEvent(new MouseEvent('mouseenter'));
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="relative">
      <Cast hatch="diagonal" />
      <div ref={ref} data-project-card className={`${wow.frame} texture-bg relative aspect-[16/10] overflow-hidden`}>
        <ProjectVisual slug={slug} />
      </div>
    </div>
  );
}

const work = [
  { slug: 'sublime-agents', to: 'site/case-study', big: 'Under 2 hours, not days', small: 'from a missed email attack to a rule that catches it', name: 'AI agent for email security', at: 'Sublime Security' },
  { slug: 'query-language', href: 'https://itspatmorgan.com/work/query-language', big: '1 day, not 21', small: 'for new customers to run their first query', name: 'Visual query builder', at: 'JupiterOne' },
];

function Work() {
  return (
    <div className={`${wide} space-y-20 pt-14 lg:space-y-32 lg:pt-24`}>
      {work.map((w, i) => {
        const inside = (
          <>
            <div className={`lg:col-span-8 ${i % 2 ? 'lg:order-last' : ''}`}><Card slug={w.slug} /></div>
            <div className="lg:col-span-4">
              <p className={`${statement} text-[3rem] leading-[0.94] lg:text-[clamp(3.25rem,5vw,4.75rem)]`}>{w.big}</p>
              <p className="mt-4 text-[17px] leading-snug text-pretty text-muted-foreground lg:text-[19px]">{w.small}</p>
              <h3 className={`${serif} mt-8 border-t border-foreground/25 pt-5 text-[1.5rem] leading-tight`}><span className={way}>{w.name}</span></h3>
              <p className="mt-2 text-[15px] text-muted-foreground">{w.at}</p>
            </div>
          </>
        );
        const look = 'group grid items-center gap-x-16 gap-y-9 lg:grid-cols-12';
        return w.to ? <Link key={w.slug} to={w.to} className={look}>{inside}</Link> : <a key={w.slug} href={w.href} className={look}>{inside}</a>;
      })}
    </div>
  );
}

function Studio() {
  return (
    <div className={`${wide} pt-14 lg:pt-24`}>
      <div className="grid items-end gap-x-14 gap-y-8 lg:grid-cols-12">
        <p className={`${large} lg:col-span-8`}>The prototyping tool I built for my team, now open source</p>
        <div className="lg:col-span-4">
          <p className="max-w-[36ch] text-[17px] leading-relaxed text-pretty text-muted-foreground">It began at Sublime, where about a dozen people have made hundreds of prototypes in it. I rebuilt it as open source, for any team.</p>
          <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 text-[16px]">
            <a href="https://itspatmorgan.com/design-studio" className={`${styles.gold} inline-flex h-12 items-center px-6 transition-opacity hover:opacity-85`}>See Design Studio</a>
            <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={`${way} inline-flex items-center gap-1`}>GitHub <Out /></a>
          </p>
        </div>
      </div>
      <div className="mt-12 lg:mt-20"><Knoll /></div>
    </div>
  );
}

const lisbon = () => {
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  return h + m / 60;
};

/** The street, edge to edge, in the light it has in Lisbon right now. Run along it and the day goes by. */
function Street() {
  const open = useStage();
  const [real, setReal] = useState(lisbon);
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setInterval(() => setReal(lisbon()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const at = hour ?? real;
  const l = lightAt(at);
  return (
    <div className="mt-14 lg:mt-24">
      <div className={`${wide} grid items-end gap-x-14 gap-y-5 pb-8 lg:grid-cols-12 lg:pb-12`}>
        <h3 className={`${large} lg:col-span-8`}>It’s {clock(at)} in Lisbon, and {skyAt(at)}</h3>
        <p className="max-w-[36ch] text-[17px] leading-relaxed text-pretty text-muted-foreground lg:col-span-4"><span className="text-foreground">Rua dos Azulejos</span> is a street I designed and built that keeps the real city’s hours. You can tile a house on it.</p>
      </div>
      <button
        type="button"
        aria-label="Open Rua dos Azulejos"
        onClick={e => open('rua', e.currentTarget)}
        onPointerMove={e => {
          if (e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          setHour(5 + ((e.clientX - box.left) / box.width) * 18);
        }}
        onPointerLeave={() => setHour(null)}
        className="relative block h-[min(68vh,640px)] w-full cursor-pointer overflow-hidden border-y border-foreground/25 max-lg:h-[300px]"
      >
        {([[day, 1], [golden, l.gold], [dusk, l.blue], [night, l.dark]] as const).map(([src, o]) => (
          <img key={src} src={src} alt="" loading="lazy" className="absolute top-0 left-0 h-full w-auto max-w-none transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: o, transform: 'translateX(-13%)' }} />
        ))}
        <span className={`${styles.gold} absolute bottom-5 left-5 px-5 py-3 text-[15px] lg:bottom-8 lg:left-12`}>See it move</span>
      </button>
    </div>
  );
}

const draws = [['harmonograph', 164], ['ridgelines', 801], ['contours', 310], ['streamlines', 42], ['cells', 130], ['ripples', 21], ['planet', 76]] as const;

function Engine() {
  const open = useStage();
  const still = useReduced();
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const ink = useInk(dark) ?? undefined;
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!root.current) return;
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '300px' });
    seen.observe(root.current);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={root} className="lg:col-span-8">
      <div className="relative">
        <Cast hatch="grid" />
        <button type="button" aria-label="Open the Pattern Engine" onClick={e => open('patterns', e.currentTarget)} className={`${wow.frame} relative block aspect-[4/3] w-full cursor-pointer bg-background lg:aspect-auto lg:h-[560px]`}>
          {near && <PatternCanvas pattern={draws[at][0]} seed={draws[at][1]} theme={dark ? 'dark' : 'light'} colors={ink} motion={!still} />}
        </button>
      </div>
      <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
        {draws.map(([p], i) => (
          <li key={p}>
            <button type="button" aria-pressed={i === at} onPointerEnter={e => e.pointerType === 'mouse' && setAt(i)} onClick={() => setAt(i)} className={`cursor-pointer border-b-2 pb-0.5 capitalize ${i === at ? 'border-(--mark)' : 'border-transparent text-muted-foreground'}`}>{p}</button>
          </li>
        ))}
      </ul>
      <h3 className={`${serif} mt-6 text-[1.75rem] leading-tight lg:text-[2.25rem]`}>Pattern Engine</h3>
      <p className="mt-2 max-w-[44ch] text-[17px] leading-relaxed text-pretty text-muted-foreground">A generative art engine I designed and built. It draws an original piece for every essay I publish.</p>
    </div>
  );
}

const spelled = 'patrick';
function Mark() {
  const open = useStage();
  const still = useReduced();
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on || still) return;
    const t = window.setInterval(() => setAt(i => (i + 1) % spelled.length), 560);
    return () => {
      window.clearInterval(t);
      setAt(0);
    };
  }, [on, still]);
  const dots = dotsOf(spelled[at]);
  return (
    <div className="lg:col-span-4">
      <div className="relative">
        <Cast hatch="grid" />
        <button type="button" aria-label="Open the Pixel Mark" onClick={e => open('mark', e.currentTarget)} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className={`${styles.gold} relative grid aspect-[4/3] w-full cursor-pointer place-items-center border border-(--pen) lg:aspect-auto lg:h-[560px]`}>
          <svg viewBox="0 0 12 19" className="h-[44%]" aria-hidden="true">
            {['1', '2', '3', '4', '5', '6'].map((d, i) => (
              <rect key={d} x={i > 2 ? 7 : 0} y={(i % 3) * 7} width="5" height="5" fill="currentColor" className="transition-opacity duration-300" style={{ opacity: dots.includes(d) ? 1 : 0.1 }} />
            ))}
          </svg>
        </button>
      </div>
      <p className="mt-8 text-[15px] text-muted-foreground">The letter P in braille</p>
      <h3 className={`${serif} mt-6 text-[1.75rem] leading-tight lg:text-[2.25rem]`}>Pixel Mark</h3>
      <p className="mt-2 max-w-[36ch] text-[17px] leading-relaxed text-pretty text-muted-foreground">Four pixels that spell my initial. They can write the rest, too.</p>
    </div>
  );
}

/** The way in to the fifty principles: a plate in solid gold, with some of their drawings. */
export function Fifty() {
  const [at, setAt] = useState(10);
  const some = [10, 5, 31, 32, 7, 41, 24, 49, 26, 14];
  return (
    <Link to="site/principles" className={`${styles.gold} group block border-y border-(--pen)`}>
      <div className={`${wide} py-14 lg:py-24`}>
        <div className="grid items-end gap-x-14 gap-y-6 lg:grid-cols-12">
          <p className={`${large} lg:col-span-8`}>50 principles for making things nobody’s made</p>
          <p className={`${serif} text-[1.5rem] leading-tight lg:col-span-4`} aria-live="off">{principles[at].title}</p>
        </div>
        <div className="mt-10 grid grid-cols-5 gap-2.5 lg:mt-16 lg:grid-cols-10 lg:gap-4">
          {some.map(i => (
            <span key={i} onPointerEnter={() => setAt(i)} className={`block border border-current p-1 transition-colors lg:p-1.5 ${i === at ? 'bg-(--brand-on-gold) text-(--brand-gold)' : ''}`}>
              <Sheet i={i} t={0.85} className="w-full" />
            </span>
          ))}
        </div>
        <p className="mt-9 text-[17px] underline decoration-2 underline-offset-[6px]">See all 50 →</p>
      </div>
    </Link>
  );
}

function Writing() {
  const c = useCtl();
  return (
    <div className="pt-6 lg:pt-10">
      <div className={wide}>
        <div className="relative h-[620px] lg:h-[640px]"><ReadingRoom c={c} /></div>
        <p className="pt-6 text-[17px]"><Link to="site/writing" className={way}>Read Unknown Arts →</Link></p>
      </div>
      <div className={gap}><Fifty /></div>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <Hero />
      <Part id="work" title="Work" hatch="diagonal" side={<Link to="site/work" className="text-[15px] text-foreground underline decoration-foreground/30 underline-offset-[5px] hover:decoration-foreground">All work →</Link>}><Work /></Part>
      <Part id="design-studio" title="Design Studio" hatch="dots"><Studio /></Part>
      <Part id="projects" title="Independent projects" hatch="grid">
        <Street />
        <div className={`${wide} grid gap-x-12 gap-y-20 pt-20 lg:grid-cols-12 lg:pt-32`}>
          <Engine />
          <Mark />
        </div>
      </Part>
      <Part id="writing" title="Unknown Arts" hatch="ruled" side="193 essays, 7,700+ readers"><Writing /></Part>
    </>
  );
}
