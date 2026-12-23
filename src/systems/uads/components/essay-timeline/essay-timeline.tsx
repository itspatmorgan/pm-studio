import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useFitToLines } from '../theme-hooks';
import { listed, small } from '../type';
import { monthOf, through, yearsOf, type Essay } from './essays';
import { useEssays } from './essays-provider';

// Everything he's written, a line for each on the day it came out. Nothing is named until somebody asks. Pointing
// anywhere along a year names the nearest one right there, and a press reads it. A finger names it first, and the name is the link.

const SITE = 'https://itspatmorgan.com';

export function EssayTimeline({ picks = [], lit = null, onLit, named: says = true, only, art, onYear }: { /** Set taller than the rest. */ picks?: number[]; /** One to name from elsewhere on the page, while nothing here is pointed at. */ lit?: number | null; /** Told what's pointed at, or nothing. */ onLit?: (i: number | null) => void; /** Names it over its line. Not where the page names it already. */ named?: boolean; /** Leaves the rest faint and passes over them. */ only?: (essay: Essay) => boolean; /** Set beside the name, such as the essay's art. */ art?: (essay: Essay) => ReactNode; /** Makes each year a way to it. */ onYear?: (year: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLAnchorElement>(null);
  const everyEssay = useEssays();
  const years = useMemo(() => yearsOf(everyEssay), [everyEssay]);
  const rows = useMemo(() => years.map(y => everyEssay.map((e, i) => ({ i, at: through(e.date), date: e.date })).filter(e => e.date.startsWith(String(y)))), [everyEssay, years]);
  const [on, put] = useState<number | null>(null);
  const setOn = (i: number | null) => {
    put(i);
    onLit?.(i);
  };
  const near = (p: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    const row = rows[Math.max(0, Math.min(rows.length - 1, Math.floor(((p.clientY - box.top) / box.height) * rows.length)))];
    const x = (p.clientX - box.left) / box.width;
    const open = only ? row.filter(e => only(everyEssay[e.i])) : row;
    if (!open.length) return null;
    return open.reduce((a, b) => (Math.abs(b.at - x) < Math.abs(a.at - x) ? b : a)).i;
  };
  const read = (i: number) => window.location.assign(`${SITE}/writing/${everyEssay[i].slug}`);
  const shown = on ?? lit;
  const named = shown === null ? null : everyEssay[shown];
  const year = rows.findIndex(r => r.some(e => e.i === shown));
  const x = named ? through(named.date) * 100 : 0;
  // A title that wraps would leave the card as wide as it may be, with a gap beside it.
  useFitToLines(card, named?.slug);
  /** Where the keys begin. */
  const first = Math.max(0, only ? everyEssay.findIndex(only) : 0);
  return (
    <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] lg:grid-cols-[3.5rem_minmax(0,1fr)]">
      <div aria-hidden={onYear ? undefined : true} className="text-[12px] text-muted-foreground tabular-nums">
        {years.map(y => onYear
          ? <button key={y} type="button" onClick={() => onYear(y)} aria-label={`Go to ${y}`} className="flex h-10 w-full items-end pb-0.5 text-left leading-none decoration-foreground/40 underline-offset-4 hover:text-foreground hover:underline">{y}</button>
          : <p key={y} className="flex h-10 items-end pb-0.5 leading-none">{y}</p>)}
      </div>
      <div
        ref={root}
        role="slider"
        tabIndex={0}
        aria-label="Every essay, by date. Enter reads the one you’re on."
        aria-valuemin={1}
        aria-valuemax={everyEssay.length}
        aria-valuenow={everyEssay.length - (shown ?? first)}
        aria-valuetext={named ? `${named.title}, ${monthOf(named.date)}` : 'None yet'}
        className="relative cursor-pointer touch-pan-y outline-offset-8"
        onPointerMove={p => setOn(near(p))}
        onPointerDown={p => !(p.target as HTMLElement).closest('a') && setOn(near(p))}
        onPointerLeave={p => p.pointerType === 'mouse' && setOn(null)}
        onClick={e => {
          const touch = (e.nativeEvent as globalThis.PointerEvent).pointerType !== 'mouse';
          if (on !== null && !touch) read(on);
        }}
        onFocus={e => e.currentTarget.matches(':focus-visible') && setOn(shown ?? first)}
        onBlur={() => setOn(null)}
        onKeyDown={k => {
          const by = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[k.key];
          if (k.key === 'Enter' && on !== null) read(on);
          else if (by) {
            let to = shown === null ? first : shown + by;
            while (only && everyEssay[to] && !only(everyEssay[to])) to += by;
            if (everyEssay[to]) setOn(to);
          }
          else return;
          k.preventDefault();
        }}
      >
        {rows.map((row, y) => (
          <div key={years[y]} className="relative h-10 border-b border-(--line)">
            {row.map(e => {
              const strong = e.i === shown;
              return <i key={e.i} aria-hidden="true" className={`absolute bottom-0 -translate-x-1/2 bg-(--pen) ${strong ? 'h-[34px] w-[4px]' : picks.includes(e.i) ? 'h-[28px] w-[3px]' : `h-[16px] w-px ${only && !only(everyEssay[e.i]) ? 'opacity-15' : 'opacity-60'}`}`} style={{ left: `${e.at * 100}%` }} />;
            })}
          </div>
        ))}
        {says && named && /* Slid along by as much as the line is, so it never runs off either end. The top year's hangs under it, clear of what's above. */
          <a
            ref={card}
            href={`${SITE}/writing/${named.slug}`}
            tabIndex={-1}
            className="absolute z-10 flex w-max items-center max-w-[min(20rem,86%)] border border-(--pen) bg-background [@media(hover:hover)]:pointer-events-none"
            style={{ left: `${x}%`, ...(year ? { bottom: `calc(${(rows.length - year) * 2.5}rem + 4px)` } : { top: 'calc(2.5rem + 6px)' }), transform: `translateX(-${x}%)` }}
          >
            {art?.(named)}
            <span className="block px-4 py-2.5">
              <span className={`${small} block`}>{monthOf(named.date)}</span>
              <span className={`${listed} mt-0.5 ${art ? 'line-clamp-2' : 'block'}`}>{named.title}{art ? '' : ' →'}</span>
            </span>
          </a>}
      </div>
    </div>
  );
}
