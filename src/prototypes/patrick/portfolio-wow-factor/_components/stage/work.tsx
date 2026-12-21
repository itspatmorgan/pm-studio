import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { StudioDocs, StudioRange, StudioShare } from '@/systems/website/components/design-studio';
import { AgentFlow, Dashboards, Kits, RuleEditor, SignalChain, ThreePieces } from '@/systems/website/components/expansion';
import { FigmaFlow, QueryNaturalLanguage, QuerySentence } from '@/systems/website/components/query-builder';
import { GalleryGrowth, Handoff, OpenStudio, ScopeCheck, StudioPress, Workspace } from '@/systems/website/components/studio-case';
import { AdeJobs, AutoAccepted, AutomationConfig, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { useDark } from '@/systems/website/components/theme-hooks';
import studioDark from '../../hosted-media/studio-tour-dark.mp4';
import studioDarkStill from '../../hosted-media/studio-tour-dark.jpg';
import studio from '../../hosted-media/studio-tour.mp4';
import studioStill from '../../hosted-media/studio-tour.jpg';
import { serif } from '../book';
import { link, Out, type Hatch } from '../grid';
import { Limit } from '../living/figures';
import { makes, Parts } from '../living/parts';
import { ATTACKS, isLive, judge, Sieve } from '../living/sieve';
import { Press, Scrub, start, Toggle } from '../living/words';
import book from '../living/living.module.css';
import wow from '../wow.module.css';
import { Block, Cast } from './hatch';
import { Computer } from './computer';
import { BotHook, EmailHook, inks, QueryHook, StudioHook, TeamHook, type Parts as PageParts } from './hooks';
import type { Ctl, Knobs } from './knobs';
import { Ask, Demo, Race, Reel } from './scenes';
import styles from './stage.module.css';

// A project. It opens on the customer's problem as something to do, and then hands over the answer to try. Only then does it say
// what it is: how it came out, his part, and a reel of the real thing with nothing to read in it. The rest is a few points, each a
// whole claim with one picture under it that shows it. Nobody ever has to wait for a sentence.

const say = `${wow.newsreader} ${book.say}`;

/** Whether it's on screen. */
function useSeen<T extends HTMLElement>(part = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: part });
    watch.observe(el);
    return () => watch.disconnect();
  }, [part]);
  return [ref, seen] as const;
}

const SHOT = 4600;
/** The thing itself, shot after shot, round and round. There's nothing to read. A press holds it. */
function Sizzle({ c, hatch, shots }: { c: Ctl; hatch: Hatch; shots: ((c: Ctl) => ReactNode)[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [near, setNear] = useState(false);
  const playing = seen && !held && !c.still;
  useEffect(() => {
    const to = window.setTimeout(() => setNear(true), 1500);
    return () => window.clearTimeout(to);
  }, []);
  useEffect(() => {
    if (!playing || shots.length < 2) return;
    const next = window.setInterval(() => setAt(i => (i + 1) % shots.length), SHOT);
    return () => window.clearInterval(next);
  }, [playing, shots.length]);
  return (
    <div ref={ref} className="relative">
      <Cast hatch={hatch} />
      <div className={`${wow.frame} ${styles.frame}`}>
      <div key={at} className={styles.scene} inert>
        {shots[at]({ ...c, playing, cam: undefined, pose: near || at > 0 ? 'front' : 'side' })}
      </div>
      <button type="button" aria-label={held ? 'Play' : 'Pause'} onClick={() => setHeld(h => !h)} className="absolute inset-0 z-10 flex cursor-pointer items-end p-4 text-[13px]">
        {held && <span className="bg-background px-3 py-1.5">Paused</span>}
      </button>
      </div>
    </div>
  );
}

type Point = {
  title: string;
  line?: ReactNode;
  /** A sentence to work, set large over what it works. */
  ask?: ReactNode;
  /** One of the product's own demos, with its own words and steps under it. */
  show?: ReactNode;
  /** Something of mine, drawn at this shape. */
  own?: ReactNode;
  shape?: string;
  /** Sentences that work a figure beside them. */
  words?: ReactNode;
  figure?: ReactNode;
};
type Facts = { what: string; value: string }[];

function Proof({ c, p, product }: { c: Ctl; p: Point; product: string }) {
  return (
    <div className={p.words ? 'mx-auto w-full max-w-[1080px]' : styles.point}>
      <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-12">
        <h3 className={`${serif} text-[2rem] leading-[1.04] tracking-[-0.02em] text-balance lg:text-[clamp(2.5rem,3.4vw,3.25rem)] ${p.ask ? 'lg:col-span-12' : 'lg:col-span-7'}`}>{p.title}</h3>
        {p.ask && <div className={`${say} lg:col-span-12`}>{p.ask}</div>}
        {p.line && <p className="text-[16px] leading-relaxed text-pretty text-muted-foreground lg:col-span-5">{p.line}</p>}
      </div>
      {p.show && (
        <div className="mt-6 lg:mt-9">
          <div className={`cs-page ${product} ${styles.proof}`}>{p.show}</div>
        </div>
      )}
      {p.own && (
        <div className={`${wow.frame} relative mt-6 overflow-hidden lg:mt-9`} style={{ aspectRatio: c.phone ? '1 / 1.2' : (p.shape ?? '16 / 9') }}>
          {p.own}
        </div>
      )}
      {p.words && (
        <div className="mt-8 grid items-center gap-x-16 gap-y-10 lg:mt-12 lg:grid-cols-2">
          <div className={`${say} space-y-5`}>{p.words}</div>
          <div>{p.figure}</div>
        </div>
      )}
    </div>
  );
}

export function Case({ c, hatch = 'diagonal', hook, tryit, title, about, result, facts, shots, product = '', points, links }: { c: Ctl; hatch?: Hatch; /** The first thing met: something to do. */ hook: ReactNode; /** What the hook leads to, worked by hand. */ tryit?: Point; title: string; about: string; /** How it came out, large. */ result: [big: string, small: string]; facts: Facts; shots: ((c: Ctl) => ReactNode)[]; product?: string; points: Point[]; links?: ReactNode }) {
  return (
    <article className={`${styles.ruled} mx-auto max-w-[1320px] px-5 lg:px-12`}>
      {hook}
      {tryit && (
        <section className="flex flex-col justify-center border-t border-foreground/25 py-14 lg:min-h-[calc(100dvh-52px)] lg:py-16">
          <Proof c={c} p={tryit} product={product} />
        </section>
      )}
      <Block as="h2" hatch={hatch} title={title} />
      <header className="grid items-center gap-x-14 gap-y-10 py-14 lg:min-h-[calc(100dvh-52px)] lg:grid-cols-12 lg:py-10">
        <div className="lg:col-span-5">
          <p className={`${serif} text-[3rem] leading-[0.95] font-[380] tracking-[-0.035em] text-balance lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>{result[0]}</p>
          <p className="mt-4 text-[17px] text-muted-foreground lg:text-[19px]">{result[1]}</p>
          <p className="mt-8 max-w-[48ch] text-[16px] leading-relaxed text-pretty text-muted-foreground">{about}</p>
          <dl className="mt-6 grid grid-cols-3 gap-x-5 border-t border-foreground/25 pt-4 text-[14px] leading-snug">
            {facts.map(f => (
              <div key={f.what}>
                <dt className="text-muted-foreground">{f.what}</dt>
                <dd className="mt-1 text-balance">{f.value}</dd>
              </div>
            ))}
          </dl>
          {links && <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">{links}</p>}
        </div>
        <div className="lg:col-span-7">
          <Sizzle c={c} hatch={hatch} shots={shots} />
        </div>
      </header>
      <ol>
        {points.map(p => (
          <li key={p.title} className="pt-20 first:pt-12 lg:pt-36 lg:first:pt-20">
            <Proof c={c} p={p} product={product} />
          </li>
        ))}
      </ol>
    </article>
  );
}

/** Two lengths of time, run once it's come to. */
function Time({ still, ...race }: { still: boolean; days: number; every: number; long: string; short: string; part: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.5);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!seen || still) return;
    let raf = 0;
    const from = performance.now();
    const run = (now: number) => {
      const k = Math.min(1, (now - from) / 5200);
      setT(k);
      if (k < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [seen, still]);
  return (
    <div ref={ref} className="absolute inset-0">
      <Race t={still ? 1 : t} {...race} />
    </div>
  );
}

export function EmailCase({ c }: { c: Ctl }) {
  const now = { ...start, ...c.now };
  const score = judge(now);
  // A changed rule is a new rule, so it's judged again.
  const rule = (next: Partial<Knobs>) => c.set({ ...next, ruled: 'open' });
  return (
    <Case
      c={c}
      hook={<EmailHook />}
      title="Giving a security agent the right amount of control"
      about="Some email attacks always get through. I lead design for ADÉ, Sublime’s AI agent that writes a rule to stop the next one, and lets people decide how much it does alone."
      result={['Under 2 hours, not days', 'to stop an attack that got through']}
      facts={[
        { what: 'Role', value: 'Staff Product Designer' },
        { what: 'Team', value: '1 PM, engineers, 2 designers' },
        { what: 'When', value: '2025 to now' },
      ]}
      product="sb"
      shots={[
        c => <Demo c={c} computer wide product="sb"><MessageDetail variant="gap" /></Demo>,
        c => <Demo c={c} wide product="sb"><MessageDetail variant="handoff" /></Demo>,
        c => <Demo c={c} wide product="sb"><JobReview /></Demo>,
        c => <Demo c={c} wide product="sb"><AdeJobs /></Demo>,
      ]}
      tryit={{
        title: 'Now stop the next one',
        line: 'Right now it stops good email too. Press and drag the words to fix that. These are two weeks of sample email.',
        words: (
          <>
            <p>
              Stop any email with <Toggle on={now.qr} onChange={qr => rule({ qr })}>a QR code</Toggle>, <Toggle on={now.payroll} onChange={payroll => rule({ payroll })}>payroll wording</Toggle> and a sender’s domain under{' '}
              <Scrub value={now.days} min={2} max={180} travel={4} room={4.6} label="Days since the sender’s domain was registered" onChange={days => rule({ days })} /> days old.
            </p>
            <p>
              That stops {score.caught} of {ATTACKS} attacks, and {score.wrong} good {score.wrong === 1 ? 'email' : 'emails'} by mistake.
            </p>
            <p aria-live="polite">
              If it’s at least <Scrub value={now.bar} min={80} max={100} travel={9} room={5.4} say={v => `${v}%`} label="The score a rule needs to go live by itself" onChange={bar => rule({ bar })} /> right, it goes live.{' '}
              {now.ruled === 'accepted' ? (
                <>You <Press onClick={() => c.set({ ruled: 'open' })}>accepted</Press> this one yourself.</>
              ) : now.ruled === 'rejected' ? (
                <>You <Press onClick={() => c.set({ ruled: 'open' })}>rejected</Press> this one, so it won’t.</>
              ) : isLive(now) ? (
                <>This one is {score.right}%, so it did.</>
              ) : (
                <>This one is {score.right}%, so it waits for you to <Press onClick={() => c.set({ ruled: 'accepted' })}>accept</Press> or <Press onClick={() => c.set({ ruled: 'rejected' })}>reject</Press> it.</>
              )}
            </p>
          </>
        ),
        figure: <Sieve reading={now} />,
      }}
      points={[
        { title: 'The agent writes rules that people can read and change', line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.', show: <JobReview /> },
        { title: 'Each rule shows what it would catch before it goes live', line: 'ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks.', show: <AutoAccepted /> },
        { title: 'Each team decides how much the agent does alone', line: 'A team sets when ADÉ starts a job and the test score a rule needs to go live.', show: <AutomationConfig /> },
      ]}
    />
  );
}

export function TeamCase({ c }: { c: Ctl }) {
  return (
    <Case
      c={c}
      hook={<TeamHook c={c} />}
      title="One place for a whole product team to prototype"
      about="Everyone at Sublime had started making prototypes with AI, each on their own. I designed and built a shared studio for them, made of the product’s real parts."
      result={['Hundreds of prototypes', 'made by about a dozen people, with more each week']}
      facts={[
        { what: 'Role', value: 'Sole designer and builder' },
        { what: 'Team', value: 'About 12 at Sublime' },
        { what: 'When', value: '2026 to now' },
      ]}
      product="sc"
      shots={[
        c => <Demo c={c} wide product="sc"><Workspace /></Demo>,
        c => <Demo c={c} wide product="sc"><GalleryGrowth /></Demo>,
        c => <Demo c={c} wide product="sc"><Handoff /></Demo>,
      ]}
      points={[
        { title: 'AI prototypes were isolated, and product code too heavy', line: 'The studio is the middle ground. It uses the product’s real components and rules, so designs look real, but it lives on its own, so trying ideas stays fast.', show: <StudioRange /> },
        { title: 'Every idea keeps its whole story', line: 'The flow, the thinking behind it, a rough version to argue over, and one made with the product’s real parts.', show: <Workspace /> },
        { title: 'No one can break anyone else’s work', line: 'It knows who each person is and what they own. Changes to their own work approve themselves, and anything shared gets a review.', show: <ScopeCheck /> },
        { title: 'Engineering builds from the prototype itself', line: 'The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them.', show: <Handoff /> },
        {
          title: 'Designers outside Sublime wanted one too',
          line: (
            <>
              So I rebuilt it from scratch as open source. That’s <button type="button" onClick={() => c.visit('studio')} className={`${link} cursor-pointer text-foreground`}>Design Studio</button>.
            </>
          ),
          show: <StudioPress />,
        },
      ]}
    />
  );
}

export function QueryCase({ c }: { c: Ctl }) {
  return (
    <Case
      c={c}
      hook={<QueryHook />}
      title="Making a complex query language approachable"
      about="JupiterOne helps security teams search everything in their cloud, but only in a language of its own. I designed a visual builder that taught people the language as they used it."
      result={['1 day, not 21', 'from connecting their data to a first query of their own']}
      facts={[
        { what: 'Role', value: 'Lead Product Designer' },
        { what: 'Team', value: 'Designer and engineer, 3 months' },
        { what: 'When', value: '2022, before ChatGPT' },
      ]}
      shots={[
        c => <Demo c={c}><FigmaFlow sequence="filter" /></Demo>,
        c => <Demo c={c}><FigmaFlow sequence="select" /></Demo>,
        c => <Demo c={c}><FigmaFlow sequence="direction" /></Demo>,
      ]}
      tryit={{
        title: 'Now ask it without the language',
        ask: (
          <>
            Find data stores <Toggle on={c.now.production} onChange={production => c.set({ production })}>in production</Toggle> and <Toggle on={c.now.reach} onChange={reach => c.set({ reach })}>who can reach them</Toggle>. Press either.
          </>
        ),
        own: <Ask c={c} />,
      }}
      points={[
        { title: 'I bet the language was worth teaching', line: 'It was feature-rich but simple at its core. Getting the most out of the platform meant learning it.', show: <QuerySentence /> },
        { title: 'I showed people what they could ask', line: 'With our security team and customers, I organized hundreds of cyber asset types into categories anyone could browse.', show: <FigmaFlow sequence="select" /> },
        { title: 'New customers were querying on day one', line: 'Their first query of their own used to come after 21 days, on average.', own: <Time still={c.still} days={21} every={7} part={1} short="1 day, with the builder" long="21 days, before it" /> },
        { title: 'Today, I’d start with natural language', line: 'I’d let people ask in plain language, translate it into a query, and teach the language through that translation.', show: <QueryNaturalLanguage /> },
      ]}
    />
  );
}

export function BotCase({ c }: { c: Ctl }) {
  const { limit, block } = c.now;
  return (
    <Case
      c={c}
      hook={<BotHook c={c} />}
      title="Finding a new product in the one we already had"
      about="Signal Sciences protects websites from attacks. Customers also wanted to stop bots, and everyone expected a second product. I shaped how we did it with the first."
      result={['A new product, no rebuild', 'and a pattern for the ones after it']}
      facts={[
        { what: 'Role', value: 'Senior Product Designer' },
        { what: 'Team', value: 'Product pod, about 3 months' },
        { what: 'When', value: '2019' },
      ]}
      product="xp"
      shots={[
        c => <Demo c={c} product="xp"><Dashboards /></Demo>,
        c => <Demo c={c} product="xp"><SignalChain /></Demo>,
        c => <Demo c={c} product="xp"><RuleEditor /></Demo>,
      ]}
      tryit={{
        title: 'Now catch them all with one rule',
        line: 'Drag the limit until it stops the bots and nobody else.',
        words: (
          <p>
            When a visitor makes more than <Scrub value={limit} min={20} max={170} travel={4} room={4.6} label="Requests a minute" onChange={to => c.set({ limit: to })} /> requests a minute, <Press onClick={() => c.set({ block: !block })}>{block ? 'block' : 'flag'}</Press> them.
          </p>
        ),
        figure: <Limit limit={limit} block={block} />,
      }}
      points={[
        { title: 'The expected answer was a separate bot product. I bet on the platform.', line: 'A dozen customer interviews showed we already had the pieces. Customers needed them connected.', show: <ThreePieces /> },
        { title: 'I mapped where it could act on a request', line: 'With our tech lead, I diagrammed how it worked, so the team could align before building the content.', show: <AgentFlow /> },
        { title: 'I paired ready‑made detection with automatic response', line: 'Ready-made signals tagged common bots, and rules blocked them without customers writing their own.', show: <SignalChain /> },
        { title: 'Extending the platform beat rebuilding it', line: 'More kits were underway when the company was acquired and the work paused.', show: <Kits /> },
      ]}
    />
  );
}

function Tour({ c, from, to }: { c: Ctl; from: number; to: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const dark = useDark(ref);
  return (
    <div ref={ref} className="absolute inset-0">
      <Reel key={String(dark)} src={dark ? studioDark : studio} poster={dark ? studioDarkStill : studioStill} from={from} to={to} playing={c.playing} label="Design Studio, in use" phone="27%" />
    </div>
  );
}
function Seen({ c, children }: { c: Ctl; children: (c: Ctl) => ReactNode }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0">
      {children({ ...c, playing: seen && !c.still })}
    </div>
  );
}

export function StudioCase({ c }: { c: Ctl }) {
  const [parts, setParts] = useState<PageParts>({ corner: 0, type: 'serif', ink: 0 });
  const ink = inks[parts.ink];
  return (
    <div className={styles.remade} data-type={parts.type} data-inked={parts.ink > 0 || undefined} style={{ '--round': `${parts.corner}px`, '--ink': ink.light, '--ink-dark': ink.dark } as CSSProperties}>
    <Case
      c={c}
      hatch="dots"
      hook={<StudioHook parts={parts} onParts={setParts} />}
      title="Design Studio"
      about="A place to prototype with your product’s real parts, for designers and product managers who build. I made one for my team at Sublime, then rebuilt it as open source for any team."
      result={['Free, and open source', 'I designed this whole site in it']}
      facts={[
        { what: 'Role', value: 'Sole designer and builder' },
        { what: 'For', value: 'Any product team' },
        { what: 'Launched', value: '2026, to 30k+ views' },
      ]}
      links={
        <>
          <a href="https://itspatmorgan.com/design-studio" className={link}>See how to get it →</a>
          <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>GitHub <Out /></a>
        </>
      }
      product="sc"
      shots={[c => (c.phone ? <Tour c={c} from={0} to={21} /> : <Computer pose={c.pose} still={c.still}><Tour c={c} from={0} to={21} /></Computer>)]}
      points={[
        { title: 'The flexibility of a one‑off, the truth of production', line: 'It builds with your product’s real components, so designs look true. It lives on its own, so you can explore freely.', show: <StudioRange /> },
        { title: 'Every version sits side by side, and they all run', line: 'This is the canvas for this site. Each frame is a working version of the homepage, from the first idea to the one you’re on.', own: <Seen c={c}>{c => <Tour c={c} from={3} to={13.4} />}</Seen>, shape: '16 / 10' },
        {
          title: 'Define your parts once, then make anything with them',
          line: (
            <>
              Make a{' '}
              {makes.map((m, i) => (
                <span key={m}>
                  {i > 0 && (i === makes.length - 1 ? ' or a ' : ', a ')}
                  <Press current={c.now.make === i} onClick={() => c.set({ make: i })}>{m}</Press>
                </span>
              ))}
              . Round its corners to <Scrub value={c.now.corner} min={0} max={28} travel={8} room={4} label="Corner radius" onChange={corner => c.set({ corner })} /> and everything follows.
            </>
          ),
          own: (
            <div className="absolute inset-0 grid place-items-center p-4 lg:p-10">
              <div className="w-full max-w-[880px]">
                <Parts make={c.now.make} corner={c.now.corner} />
              </div>
            </div>
          ),
          shape: '16 / 10',
        },
        { title: 'Too polished to question? Make it rough in one click.', line: 'The same screen, finished or sketched, so people talk about the idea and not the pixels.', show: <OpenStudio /> },
        { title: 'Keep the thinking with the work', line: 'Briefs, decisions and open questions sit beside the prototype, where the whole team reads them.', show: <StudioDocs /> },
        { title: 'Share it with one link', line: 'Your team opens it in any browser, with nothing to install.', show: <StudioShare /> },
      ]}
    />
    </div>
  );
}
