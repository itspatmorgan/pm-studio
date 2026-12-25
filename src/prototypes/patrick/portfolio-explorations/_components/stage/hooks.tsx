import { useMemo, useRef, useState, type ReactNode } from 'react';
import { serif } from '../book';
import { random } from '../divide';
import { traffic } from '../living/figures';
import { Press, Scrub } from '../living/words';
import wow from '../wow.module.css';
import { Cast } from './hatch';
import type { Ctl } from './knobs';
import styles from './stage.module.css';

// The first thing anyone meets in a project, and the reason to stay. Each puts the visitor in the place the customer was in, with
// one thing to do about it and nothing to read first. What they do turns into the project's point, and that leads on down the page.

const big = `${serif} text-[2.5rem] leading-[1] font-[380] tracking-[-0.03em] text-balance lg:text-[clamp(3rem,5vw,4.75rem)]`;
const small = 'text-[17px] leading-relaxed text-pretty text-muted-foreground lg:text-[19px]';
export const solid = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 bg-foreground px-6 text-[16px] text-background transition-opacity hover:opacity-80';
const open = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-foreground px-6 text-[16px] transition-colors hover:bg-foreground hover:text-background';

/** The whole first screen: what's asked on one side, the thing itself on the other. */
function Hook({ words, children }: { words: ReactNode; children: ReactNode }) {
  return (
    <section className="grid items-center gap-x-16 gap-y-8 py-8 lg:min-h-[calc(100dvh-116px)] lg:grid-cols-2 lg:py-6">
      <div aria-live="polite" className="min-w-0">{words}</div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
/** On to what comes next on the page. */
const on = (e: { currentTarget: HTMLElement }) => {
  const next = e.currentTarget.closest('section')?.nextElementSibling;
  next?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
};

function Clue({ n, shown, children }: { n: number; shown: boolean; children: ReactNode }) {
  return (
    <span className={`relative transition-[background-color] duration-500 ${shown ? 'bg-[#b0341f]/15 shadow-[0_2px_0_#b0341f] dark:bg-[#ff8a70]/20 dark:shadow-[0_2px_0_#ff8a70]' : ''}`} style={{ transitionDelay: `${n * 260}ms` }}>
      {children}
      <sup className={`inline-block w-0 pl-0.5 font-sans text-[11px] font-semibold text-[#b0341f] transition-opacity duration-500 dark:text-[#ff8a70] ${shown ? '' : 'opacity-0'}`} style={{ transitionDelay: `${n * 260}ms` }}>
        {n}
      </sup>
    </span>
  );
}
const code = (() => {
  const r = random(5);
  return Array.from({ length: 21 * 21 }, (_, i) => {
    const [x, y] = [i % 21, Math.floor(i / 21)];
    const corner = [[0, 0], [14, 0], [0, 14]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
    if (!corner) return r() > 0.52;
    const far = Math.max(Math.abs(x - corner[0] - 3), Math.abs(y - corner[1] - 3));
    return far !== 2;
  });
})();

/** The email that got through. Would you have? */
export function EmailHook() {
  const [said, setSaid] = useState<'in' | 'out' | null>(null);
  const shown = said !== null;
  return (
    <Hook
      words={
        said ? (
          <div key="after" className={styles.said}>
            <h2 className={big}>{said === 'out' ? 'Good catch. It’s an attack.' : 'It was an attack.'}</h2>
            <p className={`${small} mt-6 max-w-[34ch]`}>
              {said === 'out' ? 'Every filter let it through.' : 'Every filter let it in, too.'} Stopping the next one used to take an engineer days or weeks.
            </p>
            <button type="button" autoFocus className={`${solid} mt-9`} onClick={on}>
              Try stopping the next one ↓
            </button>
          </div>
        ) : (
          <div key="before">
            <h2 className={big}>Would you let this email in?</h2>
            <div className="mt-9 flex flex-wrap gap-3">
              <button type="button" className={open} onClick={() => setSaid('in')}>
                Let it in
              </button>
              <button type="button" className={solid} onClick={() => setSaid('out')}>
                Stop it
              </button>
            </div>
          </div>
        )
      }
    >
      <div className="relative mx-auto max-w-[540px]">
      <Cast hatch="diagonal" up />
      <div className={`${wow.frame} relative border border-foreground/25 bg-background p-6 lg:p-9`}>
        <p className="text-[15px] font-medium">Payroll Operations</p>
        <p className="mt-0.5 text-[14px] break-words text-muted-foreground">
          payroll-verify@<Clue n={1} shown={shown}>employee-benefits.co</Clue>
        </p>
        <h3 className="mt-6 border-t border-foreground/20 pt-6 text-[21px] leading-tight font-medium lg:text-[24px]">Action required: payroll profile verification</h3>
        <p className="mt-4 text-[16px] leading-relaxed">
          Your payroll profile requires verification before the next pay cycle. Confirm your direct deposit details <Clue n={2} shown={shown}>to avoid a delay in payment</Clue>.
        </p>
        <div className="mt-6 flex items-end justify-between gap-6">
          <svg viewBox="0 0 21 21" className="size-[104px] shrink-0" shapeRendering="crispEdges" role="img" aria-label="A QR code">
            {code.map((c, i) => c && <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1.02" height="1.02" fill="currentColor" />)}
          </svg>
          <ol className={`flex-1 space-y-1 text-[13px] leading-snug text-[#b0341f] transition-opacity delay-700 duration-500 dark:text-[#ff8a70] ${shown ? '' : 'opacity-0'}`} aria-hidden={!shown}>
            <li>1. A new domain, not your company’s</li>
            <li>2. Your pay, and a rush</li>
            <li>3. A code, where a filter would read a link</li>
          </ol>
        </div>
      </div>
      </div>
    </Hook>
  );
}

/** The box new customers got. */
export function QueryHook() {
  const [text, setText] = useState('');
  const [tried, setTried] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const knows = /^\s*find\s+data_?store\s+with\s+\S+\s*=/i.test(tried ?? '');
  return (
    <Hook
      words={
        tried === null ? (
          <div key="before">
            <h2 className={big}>Which of your databases are live?</h2>
            <p className={`${small} mt-6`}>You have a question, and this is the box. Go on, ask it.</p>
          </div>
        ) : (
          <div key="after" className={styles.said}>
            <h2 className={big}>{knows ? 'You’re the first.' : 'Nobody else knew, either.'}</h2>
            <p className={`${small} mt-6 max-w-[36ch]`}>{knows ? 'Almost nobody arrived knowing the language.' : 'The box only understood a language of its own.'} It took new customers 21 days to ask their first question.</p>
            <button type="button" autoFocus className={`${solid} mt-9`} onClick={on}>
              Ask it in two clicks ↓
            </button>
          </div>
        )
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          setTried(text);
        }}
        className={`${wow.frame} texture-bg px-5 py-14 lg:px-10 lg:py-28`}
      >
        <div className="flex h-16 items-center gap-3 border-2 border-foreground bg-background px-5">
          <input
            ref={field}
            value={text}
            onChange={e => setText(e.target.value)}
            aria-label="Ask your question"
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent font-mono text-[17px] outline-none"
          />
          <button type="submit" className="shrink-0 cursor-pointer bg-foreground px-4 py-2 text-[15px] text-background transition-opacity hover:opacity-80">
            Ask
          </button>
        </div>
        <p role="status" className="mt-4 min-h-6 font-mono text-[14px] text-[#b0341f] dark:text-[#ff8a70]">
          {tried !== null && !knows && 'Expected FIND. No results.'}
        </p>
        {tried === null && (
          <button type="button" onClick={() => setTried('')} className="cursor-pointer text-[15px] text-muted-foreground underline decoration-foreground/30 underline-offset-4 hover:text-foreground">
            I have no idea
          </button>
        )}
      </form>
    </Hook>
  );
}

const LIMIT = 60;
const bots = traffic.filter(v => v > LIMIT).length;
/** What each visitor has asked for lately, a mark for each time. */
function Track({ rate, still }: { rate: number; still: boolean }) {
  const gap = 900 / rate;
  return (
    <svg viewBox="0 0 120 16" preserveAspectRatio="none" className="h-4 w-full overflow-hidden" aria-hidden="true">
      <g className={still ? '' : styles.runs} style={{ '--by': `${-gap}px`, '--in': `${(60 / rate) * 1000}ms` } as Record<string, string>}>
        {Array.from({ length: Math.ceil(120 / gap) + 2 }, (_, i) => (
          <path key={i} d={`M${i * gap} 1v14`} stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
/** Some of these aren't people. */
export function BotHook({ c }: { c: Ctl }) {
  const [picked, setPicked] = useState<number[]>([]);
  const found = picked.filter(i => traffic[i] > LIMIT).length;
  const all = found === bots;
  return (
    <Hook
      words={
        all ? (
          <div key="after" className={styles.said}>
            <h2 className={big}>That’s the whole idea.</h2>
            <p className={`${small} mt-6 max-w-[36ch]`}>You found them by how fast they ask. A customer fighting bots had to write that rule by hand, again and again.</p>
            <button type="button" autoFocus className={`${solid} mt-9`} onClick={on}>
              See what I made of it ↓
            </button>
          </div>
        ) : (
          <div key="before">
            <h2 className={big}>Six of these visitors aren’t people. Find them.</h2>
            <p className={`${small} mt-6`}>Each mark is something they asked the website for.</p>
            <p className={`${serif} mt-8 text-[1.75rem] tabular-nums`}>
              {found} of {bots} found
            </p>
          </div>
        )
      }
    >
      <ol className="grid grid-cols-2 gap-x-5 gap-y-2 lg:gap-x-8">
        {traffic.map((rate, i) => {
          const on = picked.includes(i);
          const bot = rate > LIMIT;
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Visitor ${i + 1}, ${rate} requests a minute${on ? (bot ? ', a bot' : ', a person') : ''}`}
                onClick={() => setPicked(p => (p.includes(i) ? p : [...p, i]))}
                className={`flex h-9 w-full cursor-pointer items-center gap-3 border px-3 transition-colors lg:h-10 ${on ? (bot ? 'border-(--pen) bg-(--pen) text-background' : 'border-foreground/15 text-muted-foreground/50') : 'border-foreground/25 text-(--pen) hover:border-(--pen)'}`}
              >
                <span className="w-11 shrink-0 text-left text-[12px]">{on ? (bot ? 'Bot' : 'Person') : i + 1}</span>
                <Track rate={rate} still={c.still} />
              </button>
            </li>
          );
        })}
      </ol>
    </Hook>
  );
}

const CARDS = 84;
/** A small drawing of a prototype: a screen, a flow, a page of writing or a chart. */
function Card({ kind }: { kind: number }) {
  const line = 'stroke-current';
  return (
    <svg viewBox="0 0 48 34" className="block size-full" fill="none" strokeWidth="1" aria-hidden="true">
      {kind === 0 && <path className={line} d="M0 7.500h48M4 4h6M5 13h20v15H5zM30 13h13M30 18h13M30 23h8" />}
      {kind === 1 && <path className={line} d="M5 6h11v9H5zM19 6h11v9H19zM33 6h11v9H33zM16 10.500h3M30 10.500h3M5 20h11v8H5zM19 20h11v8H19z" />}
      {kind === 2 && <path className={line} d="M6 7h18M6 13h36M6 17h36M6 21h30M6 25h34" />}
      {kind === 3 && <path className={line} d="M6 28h36M9 28V18M16 28V11M23 28V15M30 28V8M37 28V20" strokeWidth="3" />}
    </svg>
  );
}
/** A team's work, all over the place, until it has one. */
export function TeamHook({ c }: { c: Ctl }) {
  const [tidy, setTidy] = useState(false);
  const [far, setFar] = useState<{ x: number; y: number } | null>(null);
  const across = c.phone ? 7 : 12;
  const down = Math.ceil(CARDS / across);
  const heap = useMemo(() => {
    const r = random(23);
    return Array.from({ length: CARDS }, (_, i) => ({ x: r() * 92, y: r() * 88, turn: (r() - 0.5) * 70, kind: Math.floor(r() * 4), wait: ((i * 37) % CARDS) * 7 }));
  }, []);
  return (
    <Hook
      words={
        tidy ? (
          <div key="after" className={styles.said}>
            <h2 className={big}>Now it’s hundreds, in one place.</h2>
            <p className={`${small} mt-6 max-w-[36ch]`}>I designed and built it for my team at Sublime. About a dozen of us use it, and there are more each week.</p>
            <button type="button" autoFocus className={`${solid} mt-9`} onClick={on}>
              See inside ↓
            </button>
          </div>
        ) : (
          <div key="before">
            <h2 className={big}>Everyone on my team started making prototypes.</h2>
            <p className={`${small} mt-6`}>Each one lived somewhere different.</p>
            <button type="button" className={`${solid} mt-9`} onClick={() => setTidy(true)}>
              Put them in one place
            </button>
          </div>
        )
      }
    >
      <div
        role="img"
        aria-label={tidy ? 'The prototypes, in order' : 'Prototypes, scattered everywhere'}
        className="relative aspect-square"
        onPointerMove={e => {
          const box = e.currentTarget.getBoundingClientRect();
          setFar({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
        }}
        onPointerLeave={() => setFar(null)}
      >
        {heap.map((p, i) => {
          const home = { x: ((i % across) / across) * 100, y: 14 + (Math.floor(i / across) / down) * 72 };
          // The pile moves out of the pointer's way.
          const [dx, dy] = far && !tidy ? [p.x + 4 - far.x, p.y + 4 - far.y] : [0, 0];
          const push = far && !tidy ? Math.max(0, 16 - Math.hypot(dx, dy)) / Math.max(1, Math.hypot(dx, dy)) : 0;
          const at = tidy ? home : { x: p.x + dx * push, y: p.y + dy * push };
          return (
            <span
              key={i}
              className="absolute border border-foreground/60 bg-background motion-reduce:transition-none"
              style={{
                left: `${at.x}%`,
                top: `${at.y}%`,
                width: `${100 / across - 1.4}%`,
                aspectRatio: '48 / 34',
                rotate: tidy ? '0deg' : `${p.turn}deg`,
                transition: tidy ? `left 760ms cubic-bezier(0.22,1,0.36,1) ${p.wait}ms, top 760ms cubic-bezier(0.22,1,0.36,1) ${p.wait}ms, rotate 760ms cubic-bezier(0.22,1,0.36,1) ${p.wait}ms` : 'left 260ms ease-out, top 260ms ease-out',
              }}
            >
              <Card kind={p.kind} />
            </span>
          );
        })}
      </div>
    </Hook>
  );
}

export type Parts = { corner: number; type: 'serif' | 'sans' | 'mono'; ink: number };
export const inks = [
  { name: 'black', light: '', dark: '' },
  { name: 'blue', light: '#1c3fb7', dark: '#9db4ff' },
  { name: 'green', light: '#13593b', dark: '#8fd6b0' },
  { name: 'red', light: '#a32c16', dark: '#ffa18c' },
];
const types = ['serif', 'sans', 'mono'] as const;
/** The page they're on is made of parts. Changing one changes it all, which is what the project is for. */
export function StudioHook({ parts, onParts }: { parts: Parts; onParts: (p: Parts) => void }) {
  const changed = parts.corner > 0 || parts.type !== 'serif' || parts.ink > 0;
  return (
    <section className="flex flex-col justify-center py-14 lg:min-h-[calc(100dvh-116px)] lg:py-8">
      <h2 className={`${serif} max-w-[19ch] text-[2.5rem] leading-[1.08] font-[380] tracking-[-0.03em] lg:text-[clamp(3.25rem,6.4vw,6.25rem)]`}>
        This page is set in <Press onClick={() => onParts({ ...parts, type: types[(types.indexOf(parts.type) + 1) % types.length] })}>{parts.type}</Press>, in <Press onClick={() => onParts({ ...parts, ink: (parts.ink + 1) % inks.length })}>{inks[parts.ink].name}</Press> ink, with{' '}
        <span className="whitespace-nowrap">
          <Scrub value={parts.corner} min={0} max={48} travel={5} room={2.4} label="Corner radius" onChange={corner => onParts({ ...parts, corner })} /> px
        </span>{' '}
        corners.
      </h2>
      <div className="mt-10 min-h-[8rem] lg:mt-14" aria-live="polite">
        {changed ? (
          <div className={styles.said}>
            <p className={`${small} max-w-[46ch]`}>You changed one part, and the whole page followed. That’s what I built for product teams: make anything, from your own real parts.</p>
            <button type="button" className={`${solid} mt-7`} onClick={on}>
              See what it can do ↓
            </button>
          </div>
        ) : (
          <p className={small}>Change any of them. Press the words, or drag the number.</p>
        )}
      </div>
    </section>
  );
}

