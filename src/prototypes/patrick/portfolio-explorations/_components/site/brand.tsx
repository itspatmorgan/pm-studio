import { useEffect, useState, type ReactNode } from 'react';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { UAMark } from '@/systems/website/components/logo';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { BrandMark } from '../brand-mark';
import living from '../../assets/about/living-room.jpg';
import portrait from '../../assets/about/portrait.jpg';
import street from '../../hosted-media/rua/strip-day.webp';
import { serif } from '../book';
import { Divide } from '../divide';
import type { Hatch } from '../grid';
import { BLACK, brandInks, BROWN, NIGHT, PAPER, SAND } from '../inks';
import { Portrait } from '../portrait';
import { everyEssay } from '../stage/essays';
import { Plate, Sheet } from '../stage/guide';
import { Block, Cast, Field } from '../stage/hatch';
import { dotsOf } from '../stage/scenes';
import wow from '../wow.module.css';
import { wide } from './shell';
import styles from './site.module.css';

const statement = `${serif} font-[380] tracking-[-0.02em] text-balance`;

// The brand on one sheet, to review. Nothing here is a picture of the brand: every swatch, hatch and drawing is what the site
// itself is made with, and each rule is shown doing its job beside the words for it.

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const light = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * channel(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255), 0);
/** How far apart two colors are to read, as WCAG measures it. */
const apart = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
  return ((x + 0.05) / (y + 0.05)).toFixed(1);
};

const note = 'text-[15px] leading-relaxed text-pretty text-muted-foreground';
const name = 'text-[15px] font-medium';

function Part({ title, hatch, says, children }: { title: string; hatch: Hatch; says: string; children: ReactNode }) {
  return (
    <section className="pt-24 lg:pt-36">
      <Block as="h2" hatch={hatch} title={title} />
      <p className={`${statement} max-w-[24ch] pt-10 text-[2.25rem] leading-[1.05] lg:pt-16 lg:text-[clamp(2.75rem,4.4vw,4.25rem)]`}>{says}</p>
      <div className="pt-10 lg:pt-16">{children}</div>
    </section>
  );
}

function Swatch({ hex, title, use, on, className = '' }: { hex: string; title: string; use: string; on: string; className?: string }) {
  return (
    <div className={`flex min-h-[190px] flex-col justify-between border border-foreground/25 p-5 lg:min-h-[300px] lg:p-6 ${className}`} style={{ background: hex, color: on }}>
      <p className={`${serif} text-[1.75rem] leading-none lg:text-[2.25rem]`}>{title}</p>
      <p className="text-[14px] leading-snug">
        <span className="block font-mono uppercase">{hex}</span>
        <span className="mt-1 block max-w-[26ch]">{use}</span>
      </p>
    </div>
  );
}

function Half({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return <div data-color-mode={dark ? 'dark' : 'light'} className={`${dark ? styles.onBlack : styles.onPaper} min-w-0 p-6 lg:p-12`}>{children}</div>;
}

/** The one rule about sand, seen in both modes at once. */
function Rule({ dark }: { dark?: boolean }) {
  return (
    <Half dark={dark}>
      <h3 className={`${serif} text-[1.75rem] leading-[1.08] text-balance lg:text-[2.25rem]`}>{dark ? 'On night, sand draws' : 'On paper, sand is a surface'}</h3>
      <p className={`${note} mt-3 max-w-[42ch]`}>{dark ? 'The same drawing in sand line. Lines keep its full strength so they show up. Surfaces go a step darker, because a large light area glows on black.' : 'It works like a second kind of paper. Brown draws on it and black writes on it. It’s too light to be a line or a word.'}</p>
      <div className="mt-8 grid grid-cols-2 gap-4 text-(--pen)">
        {[31, 10].map((i, k) => (
          <div key={i} className="border border-current p-2" style={!dark && k ? { background: SAND.light } : undefined}>
            <Sheet i={i} t={0.85} className="w-full" />
          </div>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px]">
        <p className="flex h-14 items-center px-4" style={{ background: dark ? SAND.dark : SAND.light, color: BLACK }}>Words on sand are black</p>
        {dark ? (
          <p className="flex h-14 items-center border px-4" style={{ color: SAND.line, borderColor: SAND.line }}>Sand words work here</p>
        ) : (
          <p className="relative flex h-14 items-center border px-4" style={{ color: SAND.light, borderColor: SAND.light }}>
            Sand words don’t work
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d="M0 100L100 0" stroke={BLACK} vectorEffect="non-scaling-stroke" /></svg>
          </p>
        )}
        <p className="text-muted-foreground">{apart(dark ? SAND.dark : SAND.light, BLACK)} to 1</p>
        <p className="text-muted-foreground">{apart(dark ? SAND.line : SAND.light, dark ? NIGHT : PAPER)} to 1{dark ? '' : ', and text needs 4.5'}</p>
      </div>
    </Half>
  );
}

const sizes = [
  ['Title', 'Newsreader 380', '104 / 109', `${statement} text-[3rem] lg:text-[6.5rem] leading-[1.05]`, 'I design and build'],
  ['Statement', 'Newsreader 380', '76 / 80', `${statement} text-[2.5rem] lg:text-[4.75rem] leading-[1.05]`, 'Under 2 hours, not days'],
  ['Heading', 'Newsreader 400', '36 / 39', `${serif} text-[1.75rem] lg:text-[2.25rem] leading-[1.08] tracking-[-0.015em]`, 'AI agent for email security'],
  ['Aside', 'Newsreader Italic', '22 / 30', `${serif} text-[1.25rem] lg:text-[1.375rem] leading-snug italic`, 'He sets his mind to unknown arts, and alters nature.'],
  ['Reading', 'Geist 400', '17 / 28', 'text-[17px] leading-relaxed', 'A generative art engine I designed and built. It draws an original piece for every essay I publish.'],
  ['Label', 'Geist 400', '15 / 22', 'text-[15px] text-muted-foreground', 'Sublime Security, 2025 to now'],
] as const;

/** When this year's essays came out, newest first, as parts of the year. */
const thisYear = everyEssay.filter(e => e.date.startsWith('2026')).map(e => (Date.parse(e.date) - Date.UTC(2026, 0, 1)) / 31536e6);

const alphabet = 'patrick';
function Spelled({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 151 19" className={className} role="img" aria-label="Patrick, spelled in pixels">
      {alphabet.split('').flatMap((l, n) => dotsOf(l).split('').map(d => <rect key={`${n}-${d}`} x={n * 23 + (+d > 3 ? 7 : 0)} y={((+d - 1) % 3) * 7} width="5" height="5" fill="currentColor" />))}
    </svg>
  );
}

/** The mark with its measurements, drawn the way a letter is cut. */
function Built() {
  return (
    <svg viewBox="-6 -7 30 34" className="mx-auto h-[300px] max-w-full lg:h-[420px]" role="img" aria-label="Four pixels, each 5 units wide, set 7 units apart on a grid two across and three down">
      {[0, 5, 7, 12].map(x => <path key={`x${x}`} d={`M${x} -3V22`} stroke="currentColor" strokeWidth=".08" opacity=".45" />)}
      {[0, 5, 7, 12, 14, 19].map(y => <path key={`y${y}`} d={`M-3 ${y}H15`} stroke="currentColor" strokeWidth=".08" opacity=".45" />)}
      {[[0, 0], [0, 7], [0, 14], [7, 0]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" fill="currentColor" />)}
      {[[7, 7], [7, 14]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" fill="none" stroke="currentColor" strokeWidth=".1" strokeDasharray=".5 .4" />)}
      <g fontSize="1.35" fill="currentColor" textAnchor="middle">
        <text x="2.5" y="-4">5</text>
        <text x="9.5" y="-4">5</text>
        <text x="6" y="-4">2</text>
        <text x="17" y="11" textAnchor="start">7 apart</text>
      </g>
      <path d="M16 7V14M15.5 7h1M15.5 14h1" stroke="currentColor" strokeWidth=".1" fill="none" />
    </svg>
  );
}

const hatches: [Hatch, string, string][] = [
  ['diagonal', 'Diagonal', 'Work'],
  ['dots', 'Dots', 'Design Studio'],
  ['grid', 'Grid', 'Independent projects'],
  ['ruled', 'Ruled', 'Writing'],
  ['cross', 'Cross', 'About'],
];

function Again({ children }: { children: (n: number) => ReactNode }) {
  const still = useReduced();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (still) return;
    const t = window.setInterval(() => setN(k => k + 1), 2600);
    return () => window.clearInterval(t);
  }, [still]);
  return <>{children(n)}</>;
}

const retired = ['Bright gold', 'The icon sidebar', 'Headlines in the same sans as the text', 'Narrow columns of small type', 'Tilted polaroids', 'Rounded cards and soft shadows', 'The collage card', 'The pixel wave headline'];

export function BrandSheet() {
  return (
    <article className={wide}>
      <header className="grid items-end gap-x-14 gap-y-10 pt-10 lg:grid-cols-12 lg:pt-16">
        <h1 className={`${statement} text-[3.25rem] leading-[1.05] lg:col-span-8 lg:text-[clamp(4.5rem,7.6vw,7rem)]`}><span className="tracking-[0.015em]">T</span>wo papers, one line, and a pixel</h1>
        <p className={`${note} max-w-[38ch] !text-[17px] lg:col-span-4`}>The brand on one sheet. It should feel like a well-made magazine with technical drawings in it: confident type, fine line art, and a lot of open paper.</p>
      </header>
      <div className="-mx-6 pt-10 sm:-mx-10 lg:pt-16"><Divide wide seed={12} /></div>

      <Part title="Color" hatch="diagonal" says="Two papers, sand and white, with brown line and black type">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <Swatch className="lg:col-span-5" hex={PAPER} on={BLACK} title="Paper" use="Most of every page in light mode." />
          <Swatch className="lg:col-span-4" hex={SAND.light} on={BLACK} title="Sand" use="The second paper. Portraits, and whole sections that deserve their own stock." />
          <Swatch className="lg:col-span-3" hex={BROWN} on={PAPER} title="Brown" use="Everything that’s drawn on paper." />
          <Swatch className="lg:col-span-3" hex={BLACK} on={PAPER} title="Black" use="Words, and the button on paper." />
          <Swatch className="lg:col-span-4" hex={SAND.dark} on={BLACK} title="Sand at night" use="The same surface in dark mode, a step darker so it looks the same on black." />
          <Swatch className="lg:col-span-5" hex={NIGHT} on={SAND.line} title="Night" use="Most of every page in dark mode." />
        </div>
        <div className="mt-14 grid border border-foreground/25 lg:mt-20 lg:grid-cols-2">
          <Rule />
          <Rule dark />
        </div>
        <div className="mt-14 grid items-center gap-x-14 gap-y-6 lg:mt-20 lg:grid-cols-12">
          <div className="flex h-24 border border-foreground/25 lg:col-span-8" aria-hidden="true">
            <i className="w-[70%]" style={{ background: PAPER }} /><i className="w-[18%]" style={{ background: SAND.light }} /><i className="w-[5%]" style={{ background: BROWN }} /><i className="w-[7%]" style={{ background: BLACK }} />
          </div>
          <p className={`${note} lg:col-span-4`}><span className="text-foreground">How much of each.</span> Mostly open paper. Sand comes in large pieces, a few times on a page, so each one changes the pace.</p>
        </div>
      </Part>

      <Part title="Type" hatch="ruled" says="Newsreader says it. Geist explains it.">
        <dl className="border-t border-foreground/25">
          {sizes.map(([role, face, size, look, words]) => (
            <div key={role} className="grid items-baseline gap-x-14 gap-y-3 border-b border-foreground/25 py-7 lg:grid-cols-12 lg:py-9">
              <dt className="flex gap-4 lg:col-span-3 lg:block">
                <span className={`${name} block`}>{role}</span>
                <span className="block text-[14px] text-muted-foreground lg:mt-1">{face}</span>
                <span className="block text-[14px] text-muted-foreground tabular-nums">{size}</span>
              </dt>
              <dd className={`min-w-0 text-balance lg:col-span-9 ${look}`}>{words}</dd>
            </div>
          ))}
        </dl>
        <p className={`${note} mt-7 max-w-[62ch]`}>One big statement per screen, then a clear drop to small text. Nothing in between competes with it. Sentence case everywhere, and no text smaller than 14.</p>
      </Part>

      <Part title="Pixel Mark" hatch="grid" says="Four pixels, and the letter P in braille">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
          <div className="col-span-2 grid place-items-center border border-foreground/25 p-6 lg:col-span-7"><Built /></div>
          <div className={`${styles.stock} grid min-h-[300px] place-items-center p-8 col-span-2 lg:col-span-5`}><Spelled className="w-full max-w-[420px]" /></div>
          {([[PAPER, BLACK], [SAND.light, BLACK], [BLACK, PAPER], [NIGHT, SAND.line]] as const).map(([bg, ink]) => (
            <div key={bg} className="grid h-44 place-items-center border border-foreground/25 max-lg:col-span-1 lg:col-span-3" style={{ background: bg, color: ink }}>
              <svg viewBox="0 0 12 19" className="h-20" aria-hidden="true">{[[0, 0], [0, 7], [0, 14], [7, 0]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" fill="currentColor" />)}</svg>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-3">
          <div>
            <div className="flex h-20 items-end gap-6">{['size-5', 'size-8', 'size-12', 'size-20'].map(s => <BrandMark key={s} className={s} />)}</div>
            <p className={`${name} mt-5`}>On a tile</p>
            <p className={`${note} mt-1`}>For the top bar and the browser tab. A light hairline and four pixels, with no fill, so it sits on any of the papers.</p>
          </div>
          <div>
            <div className="flex h-20 items-end"><Spelled className="h-9 max-w-full" /></div>
            <p className={`${name} mt-5`}>As letters</p>
            <p className={`${note} mt-1`}>It writes the rest of the alphabet too. Use it big or leave it out.</p>
          </div>
          <div>
            <div className={`flex h-20 w-fit items-center px-6`} style={{ background: BLACK, color: SAND.line }}><UAMark color="currentColor" height={34} /></div>
            <p className={`${name} mt-5`}>Unknown Arts</p>
            <p className={`${note} mt-1`}>The newsletter’s own mark, in the same sand. It stays with the writing.</p>
          </div>
        </div>
      </Part>

      <Part title="Illustration" hatch="dots" says="Draw the idea, not a decoration">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-3">
          {[[31, 'One idea each', 'A plain diagram that makes a point by itself. Move across it and it redraws.'], [10, 'One weight of line', 'Even, thin and technical, like a plate from an old science book.'], [49, 'Solid where it matters', 'The part you should look at is filled in. The rest is line.']].map(([i, title, says]) => (
            <div key={title}>
              <Plate i={+i} />
              <p className={`${name} mt-5`}>{title}</p>
              <p className={`${note} mt-1`}>{says}</p>
            </div>
          ))}
        </div>
        <div className="mt-20 grid gap-4 lg:mt-28 lg:grid-cols-2">
          {([['harmonograph', 164, false], ['ridgelines', 801, true]] as const).map(([pattern, seed, dark]) => (
            <div key={pattern} className="relative h-[320px] border border-foreground/25 lg:h-[460px]" style={{ background: dark ? NIGHT : PAPER }}>
              <PatternCanvas pattern={pattern} seed={seed} theme={dark ? 'dark' : 'light'} colors={brandInks[dark ? 'dark' : 'light']} motion={false} />
            </div>
          ))}
        </div>
        <p className={`${name} mt-5`}>Pattern Engine art</p>
        <p className={`${note} mt-1 max-w-[56ch]`}>The big, loose drawings. Brown on paper or sand on night, one to a page. An essay always gets the same one, so it becomes its face.</p>
        <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:mt-28 lg:grid-cols-12">
          <div className="relative sm:col-span-1 lg:col-span-4">
            <div className={`${styles.stock} border border-(--pen)`} style={{ color: BLACK }}><div data-color-mode="light"><Portrait src={portrait} alt="Patrick, engraved in brown on sand" className="aspect-[4/5]" /></div></div>
            <p className={`${name} mt-5`}>Portraits and gatherings</p>
            <p className={`${note} mt-1`}>Engraved in line from the photo. Move across one and the photo comes back.</p>
          </div>
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 gap-4">
              <img src={living} alt="Patrick at home" className="h-[260px] w-full object-cover lg:h-[420px]" />
              <img src={street} alt="Tiled houses on Rua dos Azulejos" className="h-[260px] w-full object-cover lg:h-[420px]" />
            </div>
            <p className={`${name} mt-5`}>Photos and products</p>
            <p className={`${note} mt-1 max-w-[56ch]`}>Always in full color, square and unfiltered. The page is quiet so they can be loud.</p>
          </div>
        </div>
      </Part>

      <Part title="Texture" hatch="cross" says="Five hatches, and each one means something">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-5">
          {hatches.map(([hatch, title, means]) => (
            <li key={hatch}>
              <Field hatch={hatch} className="h-40 border border-foreground/25 lg:h-[224px]" />
              <p className={`${name} mt-4`}>{title}</p>
              <p className={note}>{means}</p>
            </li>
          ))}
        </ul>
        <div className="mt-16 grid gap-x-14 gap-y-14 lg:mt-24 lg:grid-cols-3">
          <div>
            <div className="relative mr-3 h-48"><Cast hatch="diagonal" /><div className="relative size-full border border-(--pen) bg-background" /></div>
            <p className={`${name} mt-9`}>Shadow</p>
            <p className={`${note} mt-1`}>Shaded the way a drawing is, in the section’s own hatch. Always down and to the right, never blurred.</p>
          </div>
          <div>
            <div className={`${wow.dots} h-48 border border-foreground/25`} />
            <p className={`${name} mt-9`}>Dot grid</p>
            <p className={`${note} mt-1`}>Only under things laid out to look at, like the parts of Design Studio.</p>
          </div>
          <div>
            <div className={`${styles.stock} h-48 border border-(--pen)`} />
            <p className={`${name} mt-9`}>Solid sand</p>
            <p className={`${note} mt-1`}>A change of paper. Use it edge to edge or behind one thing, and never for small accents.</p>
          </div>
        </div>
      </Part>

      <Part title="Parts" hatch="diagonal" says="Square corners, thin rules and room to breathe">
        <div className="grid gap-x-14 gap-y-14 lg:grid-cols-3">
          <div>
            <div className="flex h-28 items-center"><span className={`${styles.button} inline-flex h-14 items-center px-8 text-[17px]`}>Email me</span></div>
            <p className={name}>Button</p>
            <p className={`${note} mt-1`}>Black on paper and sand on night. Only for the one thing a page most wants you to do.</p>
          </div>
          <div>
            <div className="flex h-28 items-center gap-8 text-[17px]"><span className="underline decoration-2 decoration-foreground/30 underline-offset-[6px]">All work →</span><span className="underline decoration-2 decoration-(--pen) underline-offset-[6px]">All work →</span></div>
            <p className={name}>Link</p>
            <p className={`${note} mt-1`}>Underlined, and the line turns solid when you point at it. → stays here and ↗ leaves.</p>
          </div>
          <div>
            <div className="flex h-28 items-center"><svg viewBox="0 0 300 40" className="w-full" aria-hidden="true">{thisYear.map((x, i) => <path key={i} d={`M${2 + x * 296} ${i ? 14 : 0}V40`} stroke="currentColor" strokeWidth={i ? 1 : 3} opacity={i ? 0.5 : 1} />)}<path d="M0 39.5H300" stroke="currentColor" opacity=".3" /></svg></div>
            <p className={name}>Timeline</p>
            <p className={`${note} mt-1`}>One mark for each real thing, on its real date. These are this year’s essays.</p>
          </div>
        </div>
      </Part>

      <Part title="Motion" hatch="grid" says="Things move when you touch them, then they settle">
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-3">
          <Again>
            {n => (
              <>
                <div>
                  <div className="relative mr-3 h-44"><Cast hatch="grid" up={n % 2 === 1} /><div className="relative size-full border border-(--pen) bg-background transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: n % 2 ? 'translate(-5px, -5px)' : 'none' }} /></div>
                  <p className={`${name} mt-9`}>Lift</p>
                  <p className={`${note} mt-1`}>Picking something up makes its shadow longer.</p>
                </div>
                <div>
                  <div className="h-44 overflow-hidden border border-foreground/25 p-4 text-(--pen)"><Sheet i={n % 2 ? 31 : 32} t={0.85} className="h-full w-full" /></div>
                  <p className={`${name} mt-9`}>Redraw</p>
                  <p className={`${note} mt-1`}>Drawings answer the pointer. They never loop for attention.</p>
                </div>
                <div>
                  <div className="grid h-44 place-items-center border border-foreground/25">
                    <svg viewBox="0 0 12 19" className="h-24" aria-hidden="true">{['1', '2', '3', '4', '5', '6'].map((d, i) => <rect key={d} x={i > 2 ? 7 : 0} y={(i % 3) * 7} width="5" height="5" fill="currentColor" className="transition-opacity duration-300" style={{ opacity: dotsOf(alphabet[n % 7]).includes(d) ? 1 : 0.1 }} />)}</svg>
                  </div>
                  <p className={`${name} mt-9`}>Spell</p>
                  <p className={`${note} mt-1`}>The mark changes letter by fading pixels in place.</p>
                </div>
              </>
            )}
          </Again>
        </div>
      </Part>

      <Part title="Words" hatch="ruled" says="Say what it did, in as few words as it takes">
        <dl className="border-t border-foreground/25">
          {[
            ['Under 2 hours, not days', 'Reduced remediation time significantly'],
            ['A generative art engine I designed and built', 'An exploration of creative coding'],
            ['The letter P in braille', 'A playful, pixel-inspired identity'],
          ].map(([yes, no]) => (
            <div key={yes} className="grid items-baseline gap-x-14 gap-y-2 border-b border-foreground/25 py-6 lg:grid-cols-12">
              <dt className={`${serif} text-[1.5rem] leading-tight lg:col-span-7 lg:text-[1.875rem]`}>{yes}</dt>
              <dd className="text-[16px] text-muted-foreground line-through decoration-foreground/40 lg:col-span-5">{no}</dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part title="Retired" hatch="cross" says="What the new site leaves behind">
        <ul className="grid gap-x-14 border-t border-foreground/25 lg:grid-cols-2">
          {retired.map(r => <li key={r} className={`${serif} border-b border-foreground/25 py-4 text-[1.25rem] text-muted-foreground lg:text-[1.5rem]`}>{r}</li>)}
        </ul>
      </Part>
    </article>
  );
}
