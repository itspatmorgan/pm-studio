/** @studio-id vfat5bv7rvxbjkzk */
import { memo, useCallback, useMemo, useState } from 'react';
import { Link } from '@module/prototypes';
import { Button, button } from '@/systems/paper/components/button';
import { EssayArt, EssayTimeline, everyEssay, monthOf, themes, type Essay } from '@/systems/paper/components/essay-timeline';
import { Passage } from '@/systems/paper/components/ovid';
import { PrincipleDrawing, principles } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { social } from '@/systems/paper/components/site-shell';
import { useDark, usePhone } from '@/systems/paper/components/theme-hooks';
import { Out, serif, statement } from '@/systems/paper/components/type';
import { SITE } from './_data/site';
import { Site } from './_components/site';

// The archive: everything he's written for Unknown Arts. Every essay is a line on the timeline, and a page of them at a time is
// listed under it, title first, with its art beside it as a stamp. A year turns the list to that year and a theme picks out the same ones
// in both. The list keeps its length, so the principles and the feathers stay close.

/** The ones that say most about how he works with other people on a product, at least one from each part. They're here to be read, so what each one means comes
 * with it and its drawing is small. */
const held = [5, 11, 4, 22, 29, 27, 36, 43, 45];

/** A turn of the list. */
const turn = 'h-11 border border-foreground/20 px-4 whitespace-nowrap transition-colors hover:border-foreground/50 hover:z-10 disabled:text-muted-foreground/60 disabled:hover:border-foreground/20';

const shelves: { name: string; has: (e: Essay) => boolean }[] = [
  { name: 'All', has: () => true },
  { name: 'Featured', has: e => e.featured },
  ...themes.map(t => ({ name: t, has: (e: Essay) => e.theme === t })),
];

const Row = memo(function Row({ i, dark, onPoint }: { i: number; dark: boolean; onPoint: (i: number | null) => void }) {
  const e = everyEssay[i];
  return (
    <li className="border-t border-foreground/20">
      <a href={`${SITE}/writing/${e.slug}`} onPointerEnter={p => p.pointerType === 'mouse' && onPoint(i)} onPointerLeave={() => onPoint(null)} onFocus={() => onPoint(i)} onBlur={() => onPoint(null)} className="group flex h-full items-center gap-5 py-4">
        <EssayArt essay={e} dark={dark} plays className="w-16 shrink-0 border border-foreground/20 transition-colors group-hover:border-(--pen)" />
        <span>
          <span className={`${serif} block text-[1.25rem] leading-[1.2] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{e.title}</span>
          <span className="mt-1.5 block text-[14px] text-muted-foreground tabular-nums">{monthOf(e.date)}</span>
        </span>
      </a>
    </li>
  );
});

export default function Writing() {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const dark = useDark({ current: root });
  const [shelf, setShelf] = useState(shelves[0]);
  const [at, setAt] = useState<number | null>(null);
  const point = useCallback((i: number | null) => setAt(i), []);

  // A page of them at a time, so what comes after is never far down.
  const size = usePhone() ? 6 : 12;
  const [from, setFrom] = useState(0);
  const those = useMemo(() => everyEssay.flatMap((e, i) => (shelf.has(e) ? [i] : [])), [shelf]);
  // The last page is as long as any other, so nothing under it moves.
  const last = Math.max(0, those.length - size);
  const start = Math.min(from, last);

  const pick = (s: (typeof shelves)[number]) => {
    setShelf(s);
    setFrom(0);
    setAt(null);
  };
  // A theme may have nothing from that year, so it's the next one back that has.
  const go = (year: number) => {
    const i = those.findIndex(e => Number(everyEssay[e].date.slice(0, 4)) <= year);
    setFrom(i < 0 ? last : i);
  };

  return (
    <Site in="writing">
      <section ref={setRoot} className={`${wide} pt-(--section)`}>
        <header className="flex flex-wrap items-start justify-between gap-x-14 gap-y-6">
          <div>
            <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] text-[3rem] leading-none md:text-[clamp(3.5rem,5.6vw,5rem)]`}>Writing</h1>
            <p className={`${serif} mt-4 max-w-[44ch] text-[1.25rem] leading-snug text-pretty italic md:mt-5 md:text-[1.375rem]`}>Everything from my newsletter, Unknown Arts, on AI, design and systems thinking</p>
          </div>
          <div className="flex items-center gap-5 lg:flex-row-reverse">
            <Button href={social.newsletter} out>Subscribe <Out /></Button>
            <span className="text-[14px] text-muted-foreground">7,700+ readers</span>
          </div>
        </header>
        <div className="mt-28 md:mt-20">
          <EssayTimeline lit={at} only={shelf.has} onYear={go} art={e => <EssayArt essay={e} dark={dark} className="w-16 shrink-0 self-start border-r border-foreground/20" />} />
        </div>
      </section>

      <section aria-label="Essays" className={`${wide} mt-12 md:mt-16`}>
        <ul aria-label="Themes" className="flex flex-wrap pt-px pl-px text-[14px] md:text-[15px]">
          {shelves.map(s => (
            <li key={s.name} className="-mt-px -ml-px grow">
              <button type="button" aria-pressed={s === shelf} onClick={() => pick(s)} className="flex h-11 w-full items-center justify-center gap-2 border border-foreground/20 px-3.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">
                {s.name} <span className="text-[12px] tabular-nums opacity-80">{everyEssay.filter(s.has).length}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid border-b border-foreground/20 md:mt-10 md:grid-cols-2 md:gap-x-10">
          {those.slice(start, start + size).map(i => <Row key={i} i={i} dark={dark} onPoint={point} />)}
        </ul>
        {last > 0 && (
          <div className="mt-5 flex items-center justify-between gap-6 text-[15px]">
            <p aria-live="polite" className="text-muted-foreground tabular-nums">{start + 1}–{start + size} of {those.length}</p>
            <div className="flex">
              <button type="button" disabled={start === 0} onClick={() => setFrom(Math.max(0, start - size))} className={turn}>← Newer</button>
              <button type="button" disabled={start === last} onClick={() => setFrom(start + size)} className={`${turn} -ml-px`}>Older →</button>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="principles" className={`${wide} mt-(--section)`}>
        <header className="grid items-end gap-x-10 gap-y-5 md:grid-cols-12">
          <h2 id="principles" className={`${statement} text-[2.25rem] leading-[1.05] md:col-span-7 md:text-[clamp(2.5rem,4vw,3.5rem)]`}>50 principles for makers</h2>
          <p className={`${serif} text-[1.25rem] leading-snug italic md:col-span-5 md:text-[1.375rem]`}>They come from a lifetime of creative work. Writing is how I put them into words.</p>
        </header>
        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
          {held.map(i => (
            <li key={i} className="flex gap-5 border-t border-foreground/20 pt-6 pb-9 md:pb-12 lg:block">
              <PrincipleDrawing i={i} className="w-20 shrink-0 self-start lg:w-28" />
              <div className="lg:mt-6">
                <h3 className={`${serif} text-[1.5rem] leading-[1.12] tracking-[-0.01em] md:text-[1.625rem]`}>{principles[i].title}</h3>
                <p className="mt-3 max-w-[38ch] text-[16px] leading-relaxed text-pretty text-muted-foreground">{principles[i].text}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link to="principles" className={button()}>Read all {principles.length}</Link>
      </section>
      <Passage of="breeze" />
    </Site>
  );
}
