import type { CSSProperties, ReactNode } from 'react';
import living from '../../assets/about/living-room.jpg';
import hollywood from '../../assets/about/personal-hollywood.jpg';
import airport from '../../assets/about/personal-airport.jpg';
import portrait from '../../assets/about/portrait.jpg';
import { serif } from '../book';
import { Divide } from '../divide';
import { Inks, type Ink } from '../inks';
import { Portrait } from '../portrait';
import { Sheet } from '../stage/guide';
import { Cast, Field } from '../stage/hatch';
import wow from '../wow.module.css';
import { statement } from './home';
import { wide } from './shell';

// Which color the brand is. The same opening, drawing and dividing lines, printed in each candidate, in light and dark. Then the
// two that hold up best, set as a magazine would set them: the color as a second stock of paper, brown as the line, photos in full color.

type Tone = { name: string; says: string; stock: string; line: string; lit: string; /** Its surface at night, where that needs to be calmer than the line. */ dim?: string };
const tones: Tone[] = [
  { name: 'Sand', says: 'On the site now. Quiet and elegant, and it lets the pictures lead.', stock: '#dccbad', line: '#4a3726', lit: '#dccbad', dim: '#cebb9a' },
  { name: 'Tan', says: 'The close second. More color, but it pulls more focus.', stock: '#cdb28a', line: '#46301f', lit: '#d4b88f' },
  { name: 'Kraft', says: 'The warmest. It has the most weight, and dates the soonest.', stock: '#bb976b', line: '#4b301d', lit: '#c9a377' },
  { name: 'Gold, for comparison', says: 'The first try. Too yellow on a screen.', stock: '#d9a53a', line: '#14110d', lit: '#e0b563' },
];
const TYPE = '#1b1510';
const PAPER = '#faf8f4';
const NIGHT = '#110d0a';
const inksOf = (t: Tone): { light: Ink; dark: Ink } => ({ light: { bg: PAPER, ink: t.line, stock: t.stock }, dark: { bg: NIGHT, ink: t.lit, stock: t.dim ?? t.lit } });

/** Something printed in a tone, in one mode, whichever the page around it is in. */
function Printed({ tone, dark = false, on, className = '', children }: { tone: Tone; dark?: boolean; on?: string; className?: string; children: ReactNode }) {
  const pen = dark ? tone.lit : tone.line;
  const look = {
    '--background': on ?? (dark ? NIGHT : PAPER),
    '--foreground': dark ? '#f4eee4' : TYPE,
    '--muted-foreground': dark ? '#a89b8a' : on ? '#4d3d2d' : '#6f6255',
    '--pen': pen,
    '--mark': dark ? (tone.dim ?? tone.lit) : tone.stock,
    background: on ?? (dark ? NIGHT : PAPER),
    color: dark ? '#f4eee4' : TYPE,
  } as CSSProperties;
  return (
    <Inks value={inksOf(tone)}>
      <div data-color-mode={dark ? 'dark' : 'light'} className={`${wow.paper} ${className}`} style={look}>{children}</div>
    </Inks>
  );
}

function Opening({ tone, dark }: { tone: Tone; dark?: boolean }) {
  return (
    <Printed tone={tone} dark={dark} className="min-w-0 p-6 lg:p-10">
      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-end gap-6 lg:gap-9">
        <p className={`${statement} text-[1.75rem] leading-[0.95] lg:text-[clamp(2.25rem,3.3vw,3.25rem)]`}>Patrick Morgan is a staff product designer who builds</p>
        <div className="relative mr-2">
          <Cast hatch="cross" />
          <div className="relative border border-(--pen)" style={{ background: dark ? NIGHT : tone.stock }}><Portrait src={portrait} alt="Patrick Morgan" className="aspect-[4/5]" /></div>
        </div>
      </div>
      <div className="mt-9 grid grid-cols-3 gap-3">
        <div className="border border-(--pen) p-1.5 text-(--pen)"><Sheet i={31} t={0.85} className="w-full" /></div>
        <div className="border border-(--pen) p-1.5" style={{ background: dark ? (tone.dim ?? tone.lit) : tone.stock, color: dark ? NIGHT : tone.line }}><Sheet i={10} t={0.85} className="w-full" /></div>
        <Field hatch="diagonal" className="h-full border border-(--pen)" />
      </div>
    </Printed>
  );
}

const caption = 'mt-2.5 text-[14px] leading-snug text-muted-foreground';

function Spread({ tone }: { tone: Tone }) {
  return (
    <>
      <Printed tone={tone} on={tone.stock} className="px-5 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1224px] gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 className={`${statement} text-[3rem] leading-[0.94] lg:col-span-9 lg:text-[clamp(4rem,7.4vw,7rem)]`}>Following the energy from one room to the next</h2>
          <div className="max-lg:hidden lg:col-span-3 lg:self-end"><Sheet i={32} t={0.85} className="w-full text-(--pen)" /></div>
          <figure className="lg:col-span-8">
            <img src={living} alt="Patrick at home on his sofa, with a guitar on the wall" className="aspect-[3/2] w-full object-cover" />
            <figcaption className={caption}>At home in Los Angeles</figcaption>
          </figure>
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <p className={`${serif} text-[1.25rem] leading-[1.42] text-pretty lg:text-[1.375rem]`}>I grew up in a small town in central Pennsylvania called Hollidaysburg. I never had a clear plan, but I knew what made me feel alive: choir, a cappella and musical theater, then philosophy, and studying abroad in Spain and Chile.</p>
            <div className="grid grid-cols-2 gap-5">
              {([[hollywood, 'Patrick below the Hollywood sign', 'Below the Hollywood sign', '25% 40%'], [airport, 'Patrick at an airport', 'At the airport', '50% 60%']] as const).map(([src, alt, says, at]) => (
                <figure key={src}>
                  <img src={src} alt={alt} className="aspect-[4/5] w-full object-cover" style={{ objectPosition: at }} />
                  <figcaption className={caption}>{says}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </Printed>
      <Printed tone={tone} className="px-5 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1224px] gap-x-10 gap-y-8 lg:grid-cols-12">
          <p className={`${serif} text-[1.75rem] leading-[1.14] italic lg:col-span-4 lg:text-[2.25rem]`}>I cared more about the outcome than how it was built.</p>
          <p className={`${serif} text-[1.125rem] leading-[1.5] text-pretty lg:col-span-4 lg:border-l lg:border-(--pen) lg:pl-8`}>I went into advertising because I was curious about creativity and business. I left it to be closer to building things.</p>
          <p className={`${serif} text-[1.125rem] leading-[1.5] text-pretty lg:col-span-4 lg:border-l lg:border-(--pen) lg:pl-8`}>From the outside, that might look like a bunch of pivots. From the inside, it felt more like following the energy from one room to the next.</p>
        </div>
      </Printed>
      <Printed tone={tone}><Divide wide seed={12} /></Printed>
    </>
  );
}

export function ColorStudy() {
  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      <div className={`${wide} space-y-14 pt-10 lg:space-y-20 lg:pt-16`}>
        {tones.map(t => (
          <section key={t.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pb-4">
              <h2 className={`${serif} text-[1.75rem] leading-tight lg:text-[2.25rem]`}>{t.name}</h2>
              <p className="text-[15px] text-muted-foreground">{t.says} <span className="font-mono text-[14px] uppercase">{t.stock}</span></p>
            </div>
            <div className="grid border border-foreground/20 lg:grid-cols-2"><Opening tone={t} /><Opening tone={t} dark /></div>
          </section>
        ))}
      </div>
      {tones.slice(0, 2).map(t => (
        <section key={t.name} className="pt-20 lg:pt-28">
          <h2 className={`${serif} ${wide} pb-6 text-[1.75rem] leading-tight lg:text-[2.25rem]`}>{t.name}, as a magazine would use it</h2>
          <Spread tone={t} />
        </section>
      ))}
    </div>
  );
}
