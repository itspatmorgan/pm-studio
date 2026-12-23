import { useState } from 'react';
import { Mark } from '../mark';
import { serif } from '../type';

// The mark at work, each as it really is somewhere: the tab his site opens in, the head of every page, and the control on his site's
// sidebar, whose pixels turn into an arrow.

const room = 'relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-background';

const Pixels = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
    {[[8, 4.5], [15, 4.5], [8, 11.5], [8, 18.5]].map(([x, y], i) => <rect key={i} x={x} y={y} width="5" height="5" fill="currentColor" />)}
  </svg>
);

/** At sixteen pixels, its smallest. */
export function InTab() {
  return (
    <div className={`${room} place-items-end! max-sm:aspect-[2/1]!`}>
      <div className="h-[62%] w-[88%] border-t border-l border-foreground/25">
        <div className="flex h-9 items-end border-b border-foreground/25 bg-foreground/4 pl-3">
          <span className="-mb-px flex h-7 items-center gap-2 border border-b-0 border-foreground/25 bg-background pr-5 pl-2 text-[11px] whitespace-nowrap">
            <Pixels className="size-4" />Patrick Morgan
          </span>
        </div>
        <p className="px-3 py-2.5 text-[11px] text-muted-foreground">itspatmorgan.com</p>
      </div>
    </div>
  );
}

export function InLockup() {
  return (
    <div className={`${room} group`}>
      <span className="flex items-center gap-3.5">
        <Mark className="size-14 transition-transform duration-300 group-hover:-translate-x-1" />
        <span className={`${serif} text-[1.375rem] leading-[1.02] tracking-[-0.015em]`}>Patrick<br />Morgan</span>
      </span>
    </div>
  );
}

/** Where each pixel goes to point the way the sidebar will. The fourth isn't needed. */
const ARROW = { close: ['translate(7px,0)', 'translate(-7px,7px)', 'translate(7px,7px)'], open: ['none', 'translate(0,7px)', 'translate(0,7px)'] };

export function InRail() {
  const [open, setOpen] = useState(true);
  const [on, setOn] = useState(false);
  const way = ARROW[open ? 'close' : 'open'];
  return (
    <div className={`${room} place-items-stretch! p-0`}>
      <div className="flex">
        <div className={`border-r border-foreground/25 bg-foreground/4 p-3 transition-[width] duration-500 ease-in-out ${open ? 'w-[58%]' : 'w-[4.25rem]'}`}>
          <button
            type="button"
            aria-label={open ? 'Close the sidebar' : 'Open the sidebar'}
            aria-expanded={open}
            onPointerEnter={() => setOn(true)}
            onPointerLeave={() => setOn(false)}
            onFocus={e => e.currentTarget.matches(':focus-visible') && setOn(true)}
            onBlur={() => setOn(false)}
            onClick={() => setOpen(!open)}
            className="block size-11 cursor-pointer border border-foreground/25 bg-background transition-colors hover:border-(--pen)"
          >
            <svg viewBox="0 0 28 28" className="size-full" aria-hidden="true">
              {[[8, 4.5], [15, 4.5], [8, 11.5], [8, 18.5]].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="5" height="5" fill="currentColor" className="transition-[transform,opacity] duration-300 ease-out" style={{ transform: on ? way[i] : undefined, opacity: on && i === 3 ? 0 : 1 }} />
              ))}
            </svg>
          </button>
          <span aria-hidden="true" className="mt-5 grid gap-3 overflow-hidden">
            {[72, 54, 63, 40].map(w => <i key={w} className="block h-px bg-foreground/35" style={{ width: open ? `${w}%` : 20 }} />)}
          </span>
        </div>
      </div>
    </div>
  );
}
