import type { Sheet } from '@/systems/uads/components/ink';
import { serif } from '@/systems/uads/components/type';
import { nameOf } from '@/systems/uads/components/pixel-field';
import { Used } from './picture';
import type { Look } from './mark';

// Everywhere the mark goes, all at once and in the look it has now: across the head of a site, in a browser's tab, as an app's icon, on
// the card a link is shared with, and repeated as an endpaper. What's done to it on the sheet is done to it here.

export function InUse({ look, sheet, moves }: { look: Look; sheet: Sheet; moves: boolean }) {
  const line = { borderColor: `color-mix(in oklab, ${sheet.line} 30%, transparent)` };
  const name = nameOf(look.mark);
  const one = { ...look, across: 1 };
  const cell = 'relative grid min-h-0 min-w-0 place-items-center overflow-hidden';
  return (
    <div className="grid size-full grid-cols-6 grid-rows-[1.25fr_1fr]" style={{ background: sheet.bg, color: sheet.words }}>
      <div className={`${cell} col-span-4 border-r border-b`} style={line}>
        <div className="flex items-center gap-[4%]">
          <Used look={{ ...one, size: 0.9 }} sheet={sheet} moves={moves} className="h-[clamp(2.5rem,7vw,6rem)] w-[clamp(2rem,5vw,4.5rem)]" />
          <span className={`${serif} text-[clamp(1.25rem,3.4vw,3rem)] leading-none tracking-[-0.02em] [white-space:nowrap]!`}>{name}</span>
        </div>
      </div>
      <div className={`${cell} col-span-2 border-b`} style={line}>
        <Used look={{ ...one, size: 0.62 }} sheet={sheet} moves={moves} className="aspect-square w-[46%] rounded-[22%] shadow-[0_0_0_1px_color-mix(in_oklab,currentColor_30%,transparent)]" />
      </div>
      <div className={`${cell} col-span-2 place-items-end! border-r`} style={line}>
        <div className="h-[62%] w-[88%] border-t border-l" style={line}>
          <div className="flex h-9 items-end border-b pl-3" style={line}>
            <span className="-mb-px flex h-7 items-center gap-2 border border-b-0 pr-4 pl-2 text-[11px] whitespace-nowrap" style={{ ...line, background: sheet.bg }}>
              <Used look={{ ...one, size: 0.95 }} sheet={sheet} moves={moves} className="size-4" />
              {name}
            </span>
          </div>
        </div>
      </div>
      <div className={`${cell} col-span-2 border-r`} style={line}>
        <div className="flex aspect-[1200/630] w-[80%] border" style={line}>
          <Used look={{ ...one, size: 0.6 }} sheet={sheet} moves={moves} className="h-full w-[38%]" />
          <span className={`${serif} flex items-end border-l p-[7%] text-[clamp(0.75rem,1.35vw,1.125rem)] leading-[1.1] tracking-[-0.01em]`} style={line}>{name === 'Design Studio' ? 'Design with intent' : 'Build a Design OS'}</span>
        </div>
      </div>
      <div className={`${cell} col-span-2`}>
        <Used look={{ ...look, across: Math.max(5, look.across), size: Math.max(0.5, Math.min(0.8, look.size + 0.1)) }} sheet={sheet} moves={moves} className="size-full" />
      </div>
    </div>
  );
}
