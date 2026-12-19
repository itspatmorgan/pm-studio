import type { ReactNode } from 'react';
import { StudioRange } from '@/systems/website/components/design-studio';
import { AgentFlow, Kits, ThreePieces } from '@/systems/website/components/expansion';
import { FigmaFlow, QuerySentence } from '@/systems/website/components/query-builder';
import { ScopeCheck, StudioPress } from '@/systems/website/components/studio-case';
import { AdeJobs, AutoAccepted, AutomationConfig } from '@/systems/website/components/sublime';
import airport from '../../assets/about/personal-airport.jpg';
import dinner from '../../assets/about/personal-dinner.jpg';
import hollywood from '../../assets/about/personal-hollywood.jpg';
import living from '../../assets/about/living-room.jpg';
import { serif } from '../book';
import { link } from '../grid';
import { Scene } from '../living/depth';
import { Limit, Query } from '../living/figures';
import { ATTACKS, isLive, judge, Sieve } from '../living/sieve';
import { Press, Scrub, start, Toggle } from '../living/words';
import book from '../living/living.module.css';
import wow from '../wow.module.css';
import type { Ctl, Knobs } from './knobs';
import { Hello, Rooms } from './scenes';
import styles from './stage.module.css';
import { Wind } from './wind';

// What there is to read, under a film or in place of one. An article opens on sentences that work the figure beside them, and
// what a visitor set in the film is still set here. The rest is the case study's own words, beside the product itself.

const say = `${wow.newsreader} ${book.say}`;
const head = `${serif} text-[2.25rem] leading-[1.04] font-[380] tracking-[-0.025em] text-balance lg:text-[3.5rem]`;
const point = `${serif} text-[1.5rem] leading-[1.14] tracking-[-0.015em] text-balance lg:text-[1.875rem]`;

type Point = { title: string; line: string; show: ReactNode; height?: number; pad?: number };

/** An article: its title and facts, something to work, then its points. */
export function Article({ title, facts, words, figure, points, product = '' }: { title: string; facts: string[]; words?: ReactNode; figure?: ReactNode; points: Point[]; product?: string }) {
  return (
    <article className={`${styles.ruled} mx-auto max-w-[1200px] px-5 pt-16 pb-28 lg:px-12 lg:pt-24 lg:pb-40`}>
      <header>
        <h2 className={`${head} max-w-[18ch]`}>{title}</h2>
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-muted-foreground">
          {facts.map(f => (
            <span key={f}>{f}</span>
          ))}
        </p>
      </header>
      {words && (
        <div className="mt-12 grid items-start gap-x-16 gap-y-10 lg:mt-20 lg:grid-cols-2">
          <div className={`${say} space-y-6`}>{words}</div>
          <div className="lg:sticky lg:top-10">{figure}</div>
        </div>
      )}
      <ol className="mt-20 space-y-20 lg:mt-32 lg:space-y-28">
        {points.map(p => (
          <li key={p.title} className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
            <div className="lg:sticky lg:top-10 lg:col-span-4 lg:self-start">
              <h3 className={point}>{p.title}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted-foreground">{p.line}</p>
            </div>
            <div className="lg:col-span-8">
              <Scene product={product} height={p.height} pad={p.pad}>{p.show}</Scene>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function EmailArticle({ c }: { c: Ctl }) {
  const now = { ...start, ...c.now };
  const score = judge(now);
  // A changed rule is a new rule, so it's judged again.
  const rule = (next: Partial<Knobs>) => c.set({ ...next, ruled: 'open' });
  return (
    <Article
      title="Giving a security agent the right amount of control"
      facts={['Staff Product Designer', '1 PM, engineers, 2 designers', '2025 to now']}
      product="sb"
      words={
        <>
          <p>
            An attack gets past the filters, so the agent writes a rule to stop the next one: quarantine any email with <Toggle on={now.qr} onChange={qr => rule({ qr })}>a QR code</Toggle>, <Toggle on={now.payroll} onChange={payroll => rule({ payroll })}>payroll wording</Toggle> and a sender’s domain under{' '}
            <Scrub value={now.days} min={2} max={180} travel={4} room={4.6} label="Days since the sender’s domain was registered" onChange={days => rule({ days })} /> days old.
          </p>
          <p>
            First it tests the rule on two weeks of email. This one stops {score.caught} of {ATTACKS} attacks, and {score.wrong} good {score.wrong === 1 ? 'email' : 'emails'} by mistake.
          </p>
          <p aria-live="polite">
            People decide how much it does alone. If a rule is at least <Scrub value={now.bar} min={80} max={100} travel={9} room={5.4} say={v => `${v}%`} label="The score a rule needs to go live by itself" onChange={bar => rule({ bar })} /> right, it goes live.{' '}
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
      }
      figure={<Sieve reading={now} />}
      points={[
        { title: 'Each rule shows what it would catch before it goes live', line: 'It runs each rule on the last 14 days of email and shows what it catches and wrongly blocks.', show: <AutoAccepted /> },
        { title: 'Each team decides how much the agent does alone', line: 'A team sets when it starts a job, and the test score a rule needs to go live.', show: <AutomationConfig /> },
        { title: 'Missed threats now get a rule in under 2 hours', line: 'A fix that took an engineer days or weeks now arrives as a rule ready to accept.', show: <AdeJobs /> },
      ]}
    />
  );
}

export function StudioArticle() {
  return (
    <Article
      title="Building one place for a whole team to prototype"
      facts={['Sole designer and builder', 'About 12 people at Sublime', '2026 to now']}
      product="sc"
      points={[
        { title: 'AI prototypes were isolated, and product code too heavy', line: 'Design Studio is the middle ground. It uses the product’s real components and rules, so designs look real, but lives on its own, so trying ideas stays fast.', show: <StudioRange />, height: 250 },
        { title: 'No one can break anyone else’s work', line: 'It knows who each person is and what they own. Changes to their own work approve themselves, and anything shared gets a review.', show: <ScopeCheck /> },
        { title: 'Designers outside Sublime wanted one too', line: 'A podcast interview, a live lesson and a launch post brought it to a wider audience.', show: <StudioPress />, height: 360, pad: 22 },
      ]}
    />
  );
}

export function QueryArticle({ c }: { c: Ctl }) {
  const { production, reach } = c.now;
  return (
    <Article
      title="Making a complex query language approachable"
      facts={['Lead Product Designer', 'Designer and engineer, 3 months', '2022, before ChatGPT']}
      words={
        <>
          <p>
            Asking a question used to mean learning a language. Now people build it: find data stores <Toggle on={production} onChange={on => c.set({ production: on })}>in production</Toggle> and <Toggle on={reach} onChange={on => c.set({ reach: on })}>who can reach them</Toggle>.
          </p>
          <p>The language is written as they go, so using the builder teaches it.</p>
        </>
      }
      figure={<Query production={production} reach={reach} />}
      points={[
        { title: 'I bet the language was worth teaching', line: 'It was feature-rich but simple at its core. Getting the most out of the platform meant learning it.', show: <QuerySentence />, height: 260 },
        { title: 'Then I showed people how to ask', line: 'They built the query visually, and every control mapped to a piece of the language.', show: <FigmaFlow sequence="filter" /> },
        { title: 'And I pushed toward full parity with the language', line: 'Even direction, written as << or >> in a query, became a control people could see and switch.', show: <FigmaFlow sequence="direction" /> },
      ]}
    />
  );
}

export function BotArticle({ c }: { c: Ctl }) {
  const { limit, block } = c.now;
  return (
    <Article
      title="Expanding a security platform for a new use case"
      facts={['Senior Product Designer', 'Product pod, about 3 months', '2019']}
      product="xp"
      words={
        <p>
          Bots look like people, only faster. When a visitor makes more than <Scrub value={limit} min={20} max={170} travel={4} room={4.6} label="Requests a minute" onChange={to => c.set({ limit: to })} /> requests a minute, <Press onClick={() => c.set({ block: !block })}>{block ? 'block' : 'flag'}</Press> them.
        </p>
      }
      figure={<Limit limit={limit} block={block} />}
      points={[
        { title: 'The expected answer was a separate bot product. I bet on the platform.', line: 'A dozen customer interviews showed we already had the pieces. Customers needed them connected.', show: <ThreePieces /> },
        { title: 'I mapped where it could act on a request', line: 'With our tech lead, I diagrammed how it worked, so the team could align before building the content.', show: <AgentFlow /> },
        { title: 'Extending the platform beat rebuilding it', line: 'More kits were underway when the company was acquired and the work paused.', show: <Kits /> },
      ]}
    />
  );
}

/** Who he is, in his own words, with his photos and every job he's had to run along. */
export function AboutPage({ c }: { c: Ctl }) {
  return (
    <article className="mx-auto max-w-[1200px] px-5 pb-16 lg:px-12 lg:pb-24">
      <header className="grid items-center gap-x-16 gap-y-10 pt-10 lg:min-h-[calc(100dvh-140px)] lg:grid-cols-12 lg:pt-12">
        <h2 className={`${head} lg:col-span-5`}>I design software, I build it, and I write about it.</h2>
        <div className={`${wow.frame} aspect-[4/3] lg:col-span-7`}>
          <Wind src={living} alt="Patrick at home on his sofa, with a guitar on the wall" keep={[0.5, 0.52]} hint onHold={c.hold} className="size-full" />
        </div>
      </header>

      <section className="mt-16 grid items-start gap-x-16 gap-y-10 lg:mt-24 lg:grid-cols-12">
        <div className={`${say} space-y-6 lg:col-span-7`}>
          <p>I grew up in a small town in central Pennsylvania called Hollidaysburg. Yes, it’s real.</p>
          <p>I wasn’t one of those kids with a clear plan for what I wanted to be, but what I did have was a pretty strong instinct for what made me feel alive. In high school, that was choir, a cappella, and musical theater. In college, it was philosophy, studying abroad in Spain and Chile, and performing music and theater whenever I could.</p>
        </div>
        <div className={`${wow.frame} aspect-[4/5] max-lg:aspect-[4/3] lg:col-span-4 lg:col-start-9`}>
          <Wind src={dinner} alt="Patrick at dinner with chopsticks" keep={[0.55, 0.4]} onHold={c.hold} className="size-full" />
        </div>
      </section>

      <section className="mt-20 lg:mt-32">
        <div className={`${say} max-w-[34em] space-y-6`}>
          <p>Since then, my life has been less of a straight line and more of a series of intuitive turns. I went into advertising because I was curious about creativity and business. I left it because I wanted to be closer to building things. I moved into design because I cared more about the outcome than how it was built.</p>
        </div>
        <div className="relative mt-14 h-[640px] lg:mt-20">
          <Rooms />
        </div>
        <p className={`${say} mt-10 max-w-[34em]`}>From the outside, that might look like a bunch of pivots. From the inside, it felt more like following the energy from one room to the next.</p>
      </section>

      <section className="mt-20 grid items-start gap-x-16 gap-y-10 lg:mt-32 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          {([[hollywood, 'Patrick below the Hollywood sign', [0.25, 0.4]], [airport, 'Patrick at an airport', [0.5, 0.6]]] as const).map(([src, alt, keep]) => (
            <div key={src} className={`${wow.frame} aspect-[3/4]`}>
              <Wind src={src} alt={alt} keep={[...keep]} onHold={c.hold} className="size-full" />
            </div>
          ))}
        </div>
        <div className={`${say} space-y-6 lg:col-span-7`}>
          <p>These days, I live in Los Angeles. I design software, write about creativity and technology, and keep trying to build a life where the different parts of me get to talk to each other.</p>
          <p>A lot of that thinking now lives in <button type="button" onClick={() => c.visit('writing')} className={`${link} cursor-pointer`}>Unknown Arts</button>. The name comes from the ancient story of Daedalus, who used his creativity to invent a way out of the labyrinth. Press and hold any of these photos to wind one of your own.</p>
        </div>
      </section>
      <section className="relative mt-16 h-[320px] lg:mt-24 lg:h-[420px]">
        <Hello />
      </section>
    </article>
  );
}
