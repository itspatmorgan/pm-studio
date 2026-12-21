/** @studio-id 3377pr2de2my6wvn */
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { social } from '@/systems/website/components/site-shell';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Art } from '../_components/art';
import { serif, STUDIO } from '../_components/book';
import { epigraph, featured, features } from '../_components/content';
import { link, Out } from '../_components/grid';
import { Nav } from '../_components/nav';
import { RUA } from '../_components/rua';
import { Depth, emailStory, studioStory } from '../_components/living/depth';
import { Edition } from '../_components/living/edition';
import { clock, Limit, Query, skyAt, Street, tiles, useLisbon } from '../_components/living/figures';
import { makes, Parts } from '../_components/living/parts';
import { Pen } from '../_components/living/pen';
import { ATTACKS, isLive, judge, Sieve } from '../_components/living/sieve';
import { Spiral, TURNS } from '../_components/living/spiral';
import { Press, ReadingContext, Scrub, start, Toggle, type Reading } from '../_components/living/words';
import styles from '../_components/living/living.module.css';
import wow from '../_components/wow.module.css';

// The living book: the homepage as a short technical book whose sentences work. The marked words are the controls, and each
// moves the figure beside it, so a project is explained by using it. One pen line runs through all of it, from the portrait
// it draws to the mark it ends on. A page can be opened for the whole case study, and at the end the reader's copy prints
// with a cover drawn from their name and the figures as they left them.

const SITE = 'https://itspatmorgan.com';
const page = 'relative mx-auto w-full max-w-[1240px] px-6 sm:px-10';
const say = `${wow.newsreader} ${styles.say}`;

function Title({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <header className="relative z-1 mb-6 lg:mb-8">
      <h2 className={`${serif} text-[2.125rem] leading-[1.06] tracking-[-0.02em] lg:text-[2.75rem]`}>{children}</h2>
      {note && <p className="mt-3 text-[14px] text-muted-foreground">{note}</p>}
    </header>
  );
}

function Writing() {
  const [at, setAt] = useState(0);
  const essay = featured[at];
  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-12">
      <div className="relative z-1 lg:col-span-6">
        <Title>Unknown Arts</Title>
        <p className={say}>My newsletter on design, craft and AI, for 7,700+ readers. Every essay gets its own drawing, made by an engine I built.</p>
        <ul className="mt-8">
          {featured.map((e, i) => (
            <li key={e.slug} className="border-t border-foreground/15 last:border-b">
              <a href={`${SITE}/writing/${e.slug}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} data-on={i === at || undefined} className="group flex items-baseline justify-between gap-6 py-2.5">
                <span className={`${wow.newsreader} text-[1.125rem] transition-transform duration-300 group-data-on:translate-x-2`}>{e.title}</span>
                <span className="text-[13px] whitespace-nowrap text-muted-foreground">{e.date}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
          <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>Subscribe <Out /></a>
          <a href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`} className={link}>Pattern Engine →</a>
        </div>
      </div>
      <div className="relative z-1 lg:col-span-5 mx-auto w-full max-w-[460px] lg:col-start-8 lg:max-w-none max-lg:order-first">
        <div className="relative aspect-square overflow-hidden border border-foreground/20 bg-background">
          <Art visual={{ pattern: essay.pattern, seed: essay.seed }} fps={30} />
        </div>
      </div>
    </div>
  );
}

const elsewhere = [
  ['Email', 'mailto:pm@itspatmorgan.com'],
  ['LinkedIn', social.linkedin],
  ['X', social.x],
  ['GitHub', social.github],
] as const;

export default function LivingBook() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [now, setNow] = useState<Reading>(start);
  const set = useCallback((next: Partial<Reading>) => setNow(r => ({ ...r, ...next })), []);
  const reading = useMemo(() => ({ now, set }), [now, set]);
  const [turns, setTurns] = useState<number | null>(null);
  const [again, setAgain] = useState(0);
  const [wound, setWound] = useState(TURNS);
  const [open, setOpen] = useState({ email: false, studio: false });
  const lisbon = useLisbon();
  const hour = now.hour ?? lisbon;
  const score = judge(now);
  const live = isLive(now);
  // A changed rule is a new rule, so it's judged again.
  const rule = (next: Partial<Reading>) => set({ ...next, ruled: 'open' });
  const deep = open.email && open.studio;
  const go = (id: string) => root.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

  return (
    <ReadingContext value={reading}>
      <div ref={root} data-book className={`${styles.book} ${wow.paper} min-h-screen bg-background text-foreground`}>
        <Nav go={go} />
        <Pen book={root} />
        <main>
          <section data-part="top" className={`${page} grid items-center gap-x-12 gap-y-12 pt-12 pb-20 lg:grid-cols-12 lg:pt-16 lg:pb-28`}>
            <div className="relative z-1 lg:col-span-6">
              <h1 className={`${serif} -ml-[0.03em] text-[3rem] leading-[0.95] font-[380] tracking-[-0.03em] lg:text-[5rem]`}>Patrick Morgan</h1>
              <p className={`${wow.newsreader} mt-7 text-[1.5rem] leading-[1.38] tracking-[-0.01em] text-pretty lg:mt-10 lg:text-[1.9375rem]`}>
                I’m a designer who <Press onClick={() => { setTurns(null); setAgain(n => n + 1); }}>builds</Press>. I design AI agents that stop email attacks, and I make tools and products of my own.
              </p>
              <p className={`${wow.newsreader} mt-8 max-w-[44ch] text-[1.125rem] leading-[1.6] text-pretty text-muted-foreground lg:mt-12`}>
                This is a short book about the work, and its marked words do things. It takes{' '}
                <Press onClick={() => setOpen({ email: !deep, studio: !deep })}>{deep ? 'ten minutes' : 'two minutes'}</Press>
                {deep ? ' with the case studies open.' : ' to read.'}
              </p>
            </div>
            <div className="mx-auto w-full max-w-[460px] lg:col-span-5 lg:col-start-8">
              <Spiral turns={turns} again={again} onTurns={setWound} />
              <p className={`${wow.newsreader} relative z-1 mt-5 text-center text-[1.125rem] lg:mt-7`}>
                One line,{' '}
                <Scrub value={turns ?? wound} min={3} max={76} travel={5} room={4} label="Turns of the line" onChange={setTurns} /> turns
              </p>
            </div>
          </section>

          <section data-part="work" className={`${page} scroll-mt-16 pt-16 lg:pt-24`}>
            <div data-pen="down" data-pull="90" className="absolute inset-y-0 left-2.5 w-0 lg:hidden" />
            <div className="grid gap-x-16 lg:grid-cols-12">
              <div className="relative z-1 max-lg:contents lg:col-span-5">
                <Title note="Sublime Security, 2025 to now">An AI agent for email security</Title>
                <div className={`${say} space-y-6 max-lg:order-3 max-lg:mt-6`}>
                  <p>
                    An attack gets past the filters. ADÉ, the agent I lead design for, writes a rule to stop the next one: quarantine any email with{' '}
                    <Toggle on={now.qr} onChange={qr => rule({ qr })}>a QR code</Toggle>, <Toggle on={now.payroll} onChange={payroll => rule({ payroll })}>payroll wording</Toggle> and a sender’s domain under{' '}
                    <Scrub value={now.days} min={2} max={180} travel={4} room={4.6} label="Days since the sender’s domain was registered" onChange={days => rule({ days })} /> days old.
                  </p>
                  <p>
                    First it tests the rule on two weeks of email. This one stops {score.caught} of {ATTACKS} attacks, and {score.wrong} good {score.wrong === 1 ? 'email' : 'emails'} by mistake.
                  </p>
                  <p aria-live="polite">
                    People decide how much it does alone. If a rule is at least{' '}
                    <Scrub value={now.bar} min={80} max={100} travel={9} room={5.4} say={v => `${v}%`} label="The score a rule needs to go live by itself" onChange={bar => rule({ bar })} /> right, it goes live.{' '}
                    {now.ruled === 'accepted' ? (
                      <>You <Press onClick={() => set({ ruled: 'open' })}>accepted</Press> this one yourself.</>
                    ) : now.ruled === 'rejected' ? (
                      <>You <Press onClick={() => set({ ruled: 'open' })}>rejected</Press> this one, so it won’t.</>
                    ) : live ? (
                      <>This one is {score.right}%, so it did.</>
                    ) : (
                      <>This one is {score.right}%, so it waits for you to <Press onClick={() => set({ ruled: 'accepted' })}>accept</Press> or <Press onClick={() => set({ ruled: 'rejected' })}>reject</Press> it.</>
                    )}
                  </p>
                </div>
              </div>
              <div className={`${styles.stays} max-lg:order-2 lg:col-span-6 lg:col-start-7 lg:pt-3`}>
                <Sieve reading={now} />
              </div>
            </div>
            <div className="relative">
              <div data-pen="across" data-pull="140" className="absolute top-1/2 right-0 left-[58%] h-0 max-lg:hidden" />
              <p className={`${serif} relative z-1 mt-14 max-w-[24ch] text-[1.75rem] leading-[1.16] tracking-[-0.015em] lg:mt-12 lg:text-[2.25rem]`}>A fix that took an engineer days or weeks now takes under 2 hours.</p>
            </div>
            <div className="mt-8">
              <Depth open={open.email} onOpen={email => setOpen(o => ({ ...o, email }))} name="the case study" product="sb" steps={emailStory} />
            </div>
          </section>

          <section className={`${page} mt-28 grid gap-x-20 gap-y-24 lg:mt-40 lg:grid-cols-2 lg:gap-x-28`}>
            <div data-pen="down" data-pull="130" className="absolute top-6 h-[34%] right-3 xl:-right-5 w-0 max-lg:hidden" />
            <div>
              <div className="relative z-1 lg:min-h-[19.5rem]">
                <h2 className={`${serif} text-[1.75rem] leading-[1.1] tracking-[-0.015em]`}>Visual query builder</h2>
                <p className="mt-2.5 mb-5 text-[14px] text-muted-foreground">JupiterOne, 2022 to 2023</p>
                <p className={say}>
                  Asking a question used to mean learning a language. Now people build it: find data stores{' '}
                  <Toggle on={now.production} onChange={production => set({ production })}>in production</Toggle> and <Toggle on={now.reach} onChange={reach => set({ reach })}>who can reach them</Toggle>. First queries took 1 day, not 21.
                </p>
              </div>
              <Query production={now.production} reach={now.reach} />
              <a href={`${SITE}/work/query-language`} className={`${link} relative z-1 mt-6 inline-block text-[15px]`}>Case study →</a>
            </div>
            <div>
              <div className="relative z-1 lg:min-h-[19.5rem]">
                <h2 className={`${serif} text-[1.75rem] leading-[1.1] tracking-[-0.015em]`}>Bot defense product</h2>
                <p className="mt-2.5 mb-5 text-[14px] text-muted-foreground">Signal Sciences and Fastly, 2019 to 2021</p>
                <p className={say}>
                  Bots look like people, only faster. When a visitor makes more than <Scrub value={now.limit} min={10} max={170} travel={4} room={4.6} label="Requests a minute" onChange={limit => set({ limit })} /> requests a minute,{' '}
                  <Press onClick={() => set({ block: !now.block })}>{now.block ? 'block' : 'flag'}</Press> them. I extended the platform to do it instead of starting over.
                </p>
              </div>
              <Limit limit={now.limit} block={now.block} />
              <a href={`${SITE}/work/expansion`} className={`${link} relative z-1 mt-6 inline-block text-[15px]`}>Case study →</a>
            </div>
          </section>

          <section data-part="design-studio" className={`${page} mt-32 scroll-mt-20 lg:mt-48`}>
            <div data-pen="down" data-pull="130" className="absolute top-0 h-1/3 left-3 xl:-left-5 w-0 max-lg:hidden" />
            <div className="grid items-center gap-x-16 lg:grid-cols-12">
              <div className={`${styles.stays} max-lg:order-2 lg:col-span-7`}>
                <div className="mx-auto max-w-[560px] lg:max-w-none">
                  <Parts make={now.make} corner={now.corner} />
                </div>
              </div>
              <div className="relative z-1 max-lg:contents lg:col-span-5">
                <Title note="Open source">Design Studio</Title>
                <div className={`${say} space-y-6 max-lg:order-3 max-lg:mt-6`}>
                  <p>
                    A studio for prototyping that I designed and built. Ask for a{' '}
                    {makes.map((m, i) => (
                      <span key={m}>
                        {i > 0 && (i === makes.length - 1 ? ' or a ' : ', a ')}
                        <Press current={now.make === i} onClick={() => set({ make: i })}>{m}</Press>
                      </span>
                    ))}
                    , and it’s made from the same parts.
                  </p>
                  <p>
                    They’re your design system’s parts, so when its corners change to <Scrub value={now.corner} min={0} max={28} travel={8} room={4.4} label="Corner radius in pixels" onChange={corner => set({ corner })} /> pixels, everything follows.
                  </p>
                  <p>At Sublime, about a dozen people have made hundreds of prototypes in it.</p>
                  <p className="flex flex-wrap gap-x-7 gap-y-3 font-sans text-[15px] tracking-[0em]">
                    <a href={`${SITE}/design-studio`} className={link}>Explore Design Studio →</a>
                    <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>GitHub <Out /></a>
                  </p>
                </div>
              </div>
            </div>
            <div data-pen="across" data-pull="190" className="relative mt-14 h-0 max-lg:hidden" />
            <div className="pt-10">
              <Depth open={open.studio} onOpen={studio => setOpen(o => ({ ...o, studio }))} name="the case study" product="sc" steps={studioStory} />
            </div>
          </section>

          <section data-part="projects" className="mt-32 scroll-mt-20 lg:mt-44">
            <div className={`${page} grid gap-x-16 lg:grid-cols-12`}>
              <div data-pen="down" data-pull="130" className="absolute top-0 h-1/2 right-3 xl:-right-5 w-0 max-lg:hidden" />
              <div className="lg:col-span-5">
                <Title>Rua dos Azulejos</Title>
              </div>
              <p className={`${say} relative z-1 lg:col-span-7`}>
                A street in Lisbon that keeps the city’s time. {now.hour === null ? 'It’s ' : 'At '}
                <Scrub value={Math.round(hour * 12) / 12} min={0} max={24} step={1 / 12} travel={2.4} round room={5.6} say={clock} label="The time in Lisbon" onChange={h => set({ hour: h })} />
                {now.hour === null ? ' there now, and ' : ', '}
                {skyAt(hour)}. Visitors tile houses of their own, in patterns from 1500 to 1960, like this one from{' '}
                <span className="whitespace-nowrap"><Scrub value={now.tile} min={0} max={tiles.length - 1} travel={34} room={5.4} say={i => String(tiles[i].year)} label="The year of the tile" onChange={tile => set({ tile })} />.</span>{' '}
                <a href={`${RUA}/k7m4p9r2v5w8x3z6`} className={`${link} font-sans text-[15px] tracking-[0em] whitespace-nowrap`}>Walk the street →</a>
              </p>
            </div>
            <div className="mt-16 lg:mt-20">
              <Street hour={hour} tile={now.tile} />
            </div>
          </section>

          <section data-part="writing" className={`${page} mt-32 scroll-mt-20 lg:mt-44`}>
            <div data-pen="down" data-pull="120" className="absolute inset-y-0 -left-3 w-0 max-lg:left-2.5 xl:-left-6" />
            <Writing />
          </section>

          <section className={`${page} mt-32 lg:mt-48`}>
            <Edition />
          </section>
        </main>

        <footer data-part="contact" className={`${page} mt-32 pb-16 lg:mt-44`}>
          <div data-pen="down" data-pull="90" className="absolute top-0 bottom-[260px] right-2.5 w-0 lg:hidden" />
          <div className="grid items-end gap-x-16 gap-y-16 lg:grid-cols-12">
            <div className="relative z-1 lg:col-span-7">
              <p className={`${serif} max-w-[22ch] text-[1.75rem] leading-[1.14] tracking-[-0.015em] italic lg:text-[2.25rem]`}>{epigraph.english}</p>
              <p className="mt-3 text-[14px] text-muted-foreground">{epigraph.source}</p>
              <ul className={`${wow.newsreader} mt-14 flex flex-wrap gap-x-8 gap-y-3 text-[1.375rem]`}>
                {elsewhere.map(([name, href]) => (
                  <li key={name}>
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-flex items-center gap-1">
                      <span className={link}>{name}</span>
                      {href.startsWith('http') && <Out size={16} className="text-muted-foreground" />}
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-[14px] text-muted-foreground">
                {features.map(f => (
                  <li key={f.href}>
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">{f.title} <Out size={12} /></a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-3 lg:col-start-10">
              <div data-pen="mark" data-pull="260" className="mx-auto aspect-[12/19] w-24 lg:w-32">
                <svg viewBox="0 0 12 19" className={`${styles.mark} block size-full`} role="img" aria-label="The Pixel Mark: the letter P in braille">
                  {[[0, 0], [7, 0], [0, 7], [0, 14]].map(([x, y]) => (
                    <rect key={`${x}${y}`} x={x} y={y} width="5" height="5" />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ReadingContext>
  );
}
