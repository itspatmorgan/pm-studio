/** @studio-id vfat5bv7rvxbjkzk */
import { memo, useCallback, useMemo, useState } from 'react';
import { Button, choice, outlined } from '@/systems/uads/components/button';
import { EssayArt, EssayTimeline, monthOf, themes, useEssays, type Essay } from '@/systems/uads/components/essay-timeline';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { wide } from '@/systems/uads/components/section';
import { social } from '@/systems/uads/components/site-shell';
import { useDark, usePhone } from '@/systems/uads/components/theme-hooks';
import { listed, Out, rowLink, small } from '@/systems/uads/components/type';
import { EssayLink } from './_components/essay-link';
import { Site } from './_components/site';

// The archive: everything he's written for Unknown Arts. Every essay is a line on the timeline, and a page of them at a time is
// listed under it, title first, with its art beside it as a stamp. A year turns the list to that year and a theme picks out the same ones
// in both. The list keeps its length, so the feathers stay close.
//
// Three spaces set it out: a section's at the top and before the feathers, 80px over the timeline and under it, and 24px between the
// themes, the list they sort and its pages, which are one thing.

const shelves: { name: string; has: (e: Essay) => boolean }[] = [
  { name: 'All', has: () => true },
  { name: 'Featured', has: e => e.featured },
  ...themes.map(t => ({ name: t, has: (e: Essay) => e.theme === t })),
];

const Row = memo(function Row({ i, dark, onPoint }: { i: number; dark: boolean; onPoint: (i: number | null) => void }) {
  const e = useEssays()[i];
  return (
    <li className="border-t border-(--line)">
      <EssayLink slug={e.slug} onPointerEnter={p => p.pointerType === 'mouse' && onPoint(i)} onPointerLeave={() => onPoint(null)} onFocus={() => onPoint(i)} onBlur={() => onPoint(null)} className="group flex h-full items-center gap-5 py-4">
        <EssayArt essay={e} dark={dark} plays className="w-16 shrink-0 border border-(--line) transition-colors group-hover:border-(--pen)" />
        <span>
          <span className={`${listed} ${rowLink} block`}>{e.title}</span>
          <span className={`${small} mt-1.5 block`}>{monthOf(e.date)}</span>
        </span>
      </EssayLink>
    </li>
  );
});

/** The page, inside the site, which hands it the essays. */
function Archive() {
  const everyEssay = useEssays();
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const dark = useDark({ current: root });
  const [shelf, setShelf] = useState(shelves[0]);
  const [at, setAt] = useState<number | null>(null);
  const point = useCallback((i: number | null) => setAt(i), []);

  // A page of them at a time, so what comes after is never far down.
  const size = usePhone() ? 6 : 12;
  const [from, setFrom] = useState(0);
  const those = useMemo(() => everyEssay.flatMap((e, i) => (shelf.has(e) ? [i] : [])), [everyEssay, shelf]);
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
    <>
      <section ref={setRoot} className={wide}>
        <PageTitle
          title="Writing"
          action={
            <div className="flex items-center gap-5 lg:flex-row-reverse">
              <Button href={social.newsletter} out>Subscribe <Out /></Button>
              <span className={small}>7,700+ readers</span>
            </div>
          }
        >
          Everything from my newsletter, Unknown Arts, on AI, design and systems thinking.
        </PageTitle>
        {/* 80px to the first lines, which stand 24px down in their row. */}
        <div className="-mt-6">
          <EssayTimeline lit={at} only={shelf.has} onYear={go} art={e => <EssayArt essay={e} dark={dark} className="w-16 shrink-0 self-start border-r border-(--line)" />} />
        </div>
      </section>

      <section aria-label="Essays" className={`${wide} mt-(--section) md:mt-20`}>
        <ul aria-label="Themes" className="flex flex-wrap pt-px pl-px">
          {shelves.map(s => (
            <li key={s.name} className="-mt-px -ml-px grow">
              <button type="button" aria-pressed={s === shelf} onClick={() => pick(s)} className={`${choice} w-full border px-3.5 md:px-2 lg:px-3.5`}>
                {s.name} <span className="text-[12px] tabular-nums opacity-80">{everyEssay.filter(s.has).length}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="mt-6 grid border-b border-(--line) md:grid-cols-2 md:gap-x-10">
          {those.slice(start, start + size).map(i => <Row key={i} i={i} dark={dark} onPoint={point} />)}
        </ul>
        {last > 0 && (
          <div className="mt-6 flex items-center justify-between gap-6">
            <p aria-live="polite" className={small}>{start + 1}–{start + size} of {those.length}</p>
            <div className="flex">
              <button type="button" disabled={start === 0} onClick={() => setFrom(Math.max(0, start - size))} className={outlined}>← Newer</button>
              <button type="button" disabled={start === last} onClick={() => setFrom(start + size)} className={`${outlined} -ml-px`}>Older →</button>
            </div>
          </div>
        )}
      </section>

      <Passage of="breeze" near />
    </>
  );
}

export default function Writing() {
  return (
    <Site in="writing">
      <Archive />
    </Site>
  );
}
