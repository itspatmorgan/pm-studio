import { useState } from 'react';
import { Mark, StudioMark } from '../mark';
import { PATRICK, STUDIO } from './parts';
import { PixelLetter } from './pixel-letter';
import { serif } from '../type';

// The two marks at work: in the tabs his site and Design Studio open in, beside their names, and as the control on his site's sidebar,
// whose pixels turn into an arrow.

const room = 'relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-background';

/** At sixteen pixels, its smallest. */
export function InTab() {
  return (
    <div className={`${room} place-items-end! max-sm:aspect-[2/1]!`}>
      <div className="h-[62%] w-[88%] border-t border-l border-foreground/25">
        <div className="flex h-9 items-end border-b border-foreground/25 bg-foreground/4 pl-3">
          <span className="-mb-px flex h-7 items-center gap-2 border border-b-0 border-foreground/25 bg-background pr-4 pl-2 text-[11px] whitespace-nowrap">
            <PixelLetter mark={PATRICK} className="h-4" />Patrick Morgan
          </span>
          <span className="flex h-7 items-center gap-2 pl-3 text-[11px] whitespace-nowrap text-muted-foreground mask-r-from-60%">
            <PixelLetter mark={STUDIO} className="h-3" />Design Studio
          </span>
        </div>
        <p className="px-3 py-2.5 text-[11px] text-muted-foreground">itspatmorgan.com</p>
      </div>
    </div>
  );
}

export function InLockup() {
  const says = `${serif} text-[1.0625rem] leading-none xl:text-[1.25rem] tracking-[-0.015em] whitespace-nowrap!`;
  return (
    <div className={room}>
      <span className="grid gap-3">
        <span className="flex items-center gap-1 xl:gap-1.5"><Mark framed={false} className="size-9 xl:size-12" /><span className={says}>Patrick Morgan</span></span>
        <span className="flex items-center gap-1 xl:gap-1.5"><StudioMark label="" className="size-9 xl:size-12" /><span className={says}>Design Studio</span></span>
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
