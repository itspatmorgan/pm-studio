/** @studio-id vfat5bv7rvxbjkzk */
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@module/prototypes';
import { Button } from '@/systems/paper/components/button';
import { EssayArt, EssayTimeline, everyEssay, themes, years, type Essay } from '@/systems/paper/components/essay-timeline';
import { Passage } from '@/systems/paper/components/ovid';
import { PrincipleSheet } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { social } from '@/systems/paper/components/site-shell';
import { useDark, useReduced } from '@/systems/paper/components/theme-hooks';
import { Out, serif, statement } from '@/systems/paper/components/type';
import { SITE } from './_data/site';
import { more, Site } from './_components/site';

// The archive: everything he's written for Unknown Arts. Every essay is a line on the timeline and a plate below it, by its own art,
// and a theme picks out the same ones in both.

const day = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

const shelves: { name: string; has: (e: Essay) => boolean }[] = [
  { name: 'All', has: () => true },
  { name: 'Featured', has: e => e.featured },
  ...themes.map(t => ({ name: t, has: (e: Essay) => e.theme === t })),
];

const Plate = memo(function Plate({ i, dark, onPoint }: { i: number; dark: boolean; onPoint: (i: number | null) => void }) {
  const e = everyEssay[i];
  return (
    <li>
      <a href={`${SITE}/writing/${e.slug}`} onPointerEnter={p => p.pointerType === 'mouse' && onPoint(i)} onPointerLeave={() => onPoint(null)} onFocus={() => onPoint(i)} onBlur={() => onPoint(null)} className="group block">
        <EssayArt essay={e} dark={dark} plays className="border border-foreground/20 transition-colors group-hover:border-(--pen)" />
        <span className="mt-3 block text-[13px] text-muted-foreground tabular-nums">{day(e.date)}</span>
        <span className={`${serif} mt-1 block text-[1.125rem] leading-[1.2] text-pretty decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{e.title}</span>
      </a>
    </li>
  );
});

export default function Writing() {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const dark = useDark({ current: root });
  const still = useReduced();
  const archive = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    if (!edge.current) return;
    // Past the foot of the running head, which is 64px tall.
    const watch = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 100), { rootMargin: '-66px 0px 0px 0px' });
    watch.observe(edge.current);
    return () => watch.disconnect();
  }, []);
  const [shelf, setShelf] = useState(shelves[0]);
  const [at, setAt] = useState<number | null>(null);
  const point = useCallback((i: number | null) => setAt(i), []);

  const pick = (s: (typeof shelves)[number]) => {
    setShelf(s);
    setAt(null);
    // From further down, back to the first of them.
    if (archive.current && archive.current.getBoundingClientRect().top < 0) archive.current.scrollIntoView();
  };
  // A theme may have nothing from that year, so it's the next one back that has.
  const go = (year: number) => years.filter(y => y <= year).map(y => document.getElementById(`year-${y}`)).find(Boolean)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });

  return (
    <Site in="writing">
      <section ref={setRoot} className={`${wide} pt-(--section)`}>
        <header className="flex flex-wrap items-start justify-between gap-x-14 gap-y-6">
          <div>
            <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] text-[3rem] leading-none md:text-[clamp(3.5rem,5.6vw,5rem)]`}>Writing</h1>
            <p className={`${serif} mt-4 max-w-[44ch] text-[1.25rem] leading-snug text-pretty italic md:mt-5 md:text-[1.375rem]`}>Everything from my newsletter, Unknown Arts, on AI, design and systems thinking</p>
          </div>
          <div className="flex items-center gap-5">
            <Button href={social.newsletter} out>Subscribe <Out /></Button>
            <span className="text-[14px] text-muted-foreground">7,700+ readers</span>
          </div>
        </header>
        <div className="mt-28 md:mt-20">
          <EssayTimeline lit={at} only={shelf.has} onYear={go} art={e => <EssayArt essay={e} dark={dark} className="w-16 shrink-0 self-start border-r border-foreground/20" />} />
        </div>
      </section>

      <div ref={archive} className="mt-9 scroll-mt-14 md:mt-12 md:scroll-mt-16">
        <div ref={edge} aria-hidden="true" className="h-px" />
        {/* It keeps to the top of the window as the years go by, and only there does it need paper behind it. */}
        <div data-stuck={stuck ? '' : undefined} className="z-20 border-b border-transparent py-3 md:sticky md:top-16 md:data-stuck:border-foreground/20 md:data-stuck:bg-background">
          <div className={wide}>
            <ul aria-label="Themes" className="flex flex-wrap pt-px pl-px text-[14px] md:text-[15px]">
              {shelves.map(s => (
                <li key={s.name} className="-mt-px -ml-px grow">
                  <button type="button" aria-pressed={s === shelf} onClick={() => pick(s)} className="flex h-11 w-full items-center justify-center gap-2 border border-foreground/20 px-3.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">
                    {s.name} <span className="text-[12px] tabular-nums opacity-80">{everyEssay.filter(s.has).length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={wide}>
          {years.map(y => {
            const those = everyEssay.flatMap((e, i) => (e.date.startsWith(String(y)) && shelf.has(e) ? [i] : []));
            return those.length > 0 && (
              <section key={y} id={`year-${y}`} aria-label={String(y)} className="scroll-mt-14 pt-9 not-first:pt-16 md:pt-12 md:scroll-mt-20 md:not-first:pt-20">
                <h2 className={`${statement} text-[2rem] leading-none tabular-nums md:text-[2.5rem]`}>{y}</h2>
                <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:mt-8 md:grid-cols-4 md:gap-x-7 md:gap-y-12 lg:grid-cols-5">
                  {those.map(i => <Plate key={i} i={i} dark={dark} onPoint={point} />)}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <section className={`${wide} mt-(--section)`}>
        <Link to="principles" className="group block">
          <h2 className={`${statement} max-w-[20ch] text-[2.25rem] leading-[1.05] md:text-[clamp(2.75rem,4.6vw,4.25rem)]`}>It all comes down to 50 principles, so I drew them</h2>
          <span className="mt-10 grid grid-cols-3 gap-2.5 md:mt-14 md:grid-cols-6 md:gap-3">
            {[34, 5, 27, 13, 29, 45].map(i => <PrincipleSheet key={i} i={i} t={0.8} className="w-full border border-foreground/20 p-2 text-(--pen)" />)}
          </span>
          <span className={`${more} mt-7 inline-block`}>All 50 principles →</span>
        </Link>
      </section>
      <Passage of="breeze" />
    </Site>
  );
}
