import { useState } from 'react';
import { Mark, StudioMark } from '../mark';
import { DOTS, partsOf, PATRICK, STUDIO, WIDE } from './parts';
import { serif } from '../type';

// Where the two logos come from and where they go: the braille they're drawn on, beside their names, and as the control on a sidebar,
// whose pixels turn into an arrow.

const room = 'relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-background';

/** The two letters as they're raised in braille, with the logo each becomes drawn around its dots. */
export function InBraille() {
  return (
    <div className={`${room} max-sm:aspect-[2/1]!`}>
      <svg viewBox="0 0 33 19" className="w-[64%] overflow-visible max-sm:w-[44%]" fill="none" aria-hidden="true">
        {[PATRICK, STUDIO].map((mark, n) => (
          <g key={mark.letter} transform={`translate(${n * 21} 0)`} strokeWidth="1">
            {[1, 2, 3, 4, 5, 6].map(dot => {
              const [x, y] = [dot > 3 ? 7 : 0, ((dot - 1) % 3) * 7];
              const raised = DOTS[mark.letter].includes(String(dot));
              const drawn = mark.at === dot && partsOf(mark).at(-1)!.shape;
              return (
                <g key={dot} transform={`translate(${x} ${y})`}>
                  {raised && <rect width={WIDE} height={WIDE} stroke="currentColor" strokeOpacity="0.45" vectorEffect="non-scaling-stroke" />}
                  {drawn && <path d={`M${drawn.map(([px, py]) => `${+(px * WIDE).toFixed(3)} ${+(py * WIDE).toFixed(3)}`).join('L')}Z`} stroke="currentColor" strokeOpacity="0.45" vectorEffect="non-scaling-stroke" />}
                  <circle cx={WIDE / 2} cy={WIDE / 2} r={raised ? 1.5 : 0.45} className={raised ? 'fill-foreground' : 'fill-foreground/35'} />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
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
