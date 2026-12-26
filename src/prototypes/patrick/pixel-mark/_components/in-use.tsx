import { sheets, type Sheet } from '@/systems/uads/components/ink';
import { partsOf } from '@/systems/uads/components/pixel-field';
import { serif } from '@/systems/uads/components/type';
import type { Look } from './mark';
import { Used } from './picture';

// The mark put to work, in the look it has now: larger than its sheet, beside its name, as an app, in a tab, and repeated. Each is on
// another of the papers, starting from the one that's picked. What's done to it on the sheet is done to it here.

export function InUse({ look, name, sheet, moves }: { look: Look; name: string; sheet: Sheet; moves: boolean }) {
  const [own, next, far, last] = sheets.map((_, i) => sheets[(sheets.indexOf(sheet) + i) % sheets.length]);
  const one = { ...look, across: 1 };
  // A letter all in one column is given less room, so its name stays beside it.
  const slim = partsOf(look.mark).every(p => p.col === 0);
  const on = (s: Sheet) => ({ background: s.bg, color: s.words });
  const cell = 'relative grid min-h-0 min-w-0 place-items-center overflow-hidden';
  return (
    <div className="@container grid size-full grid-cols-12 grid-rows-[1.1fr_1fr]">
      <div className={`${cell} col-span-5 row-span-2`} style={on(last)}>
        <Used look={{ ...one, size: 1.02 }} sheet={last} moves={moves} className="absolute inset-0 size-full" />
      </div>
      <div className={`${cell} col-span-7`} style={on(own)}>
        <div className="flex max-w-[88%] items-center gap-[3cqw]">
          <Used look={{ ...one, size: 0.96 }} sheet={own} moves={moves} className={`${slim ? 'aspect-[2/5]' : 'aspect-[4/5]'} h-[13cqw] shrink-0`} />
          <span className={`${serif} truncate pb-[0.1em] text-[5.2cqw] leading-none tracking-[-0.025em] [white-space:nowrap]!`}>{name}</span>
        </div>
      </div>
      <div className={`${cell} col-span-2`} style={on(next)}>
        <Used look={{ ...one, size: 0.6 }} sheet={last} moves={moves} className="aspect-square w-[62%] rounded-[23%]" />
      </div>
      <div className={`${cell} col-span-5`} style={on(far)}>
        <Used look={{ ...look, across: Math.max(6, look.across), size: 0.56 }} sheet={far} moves={moves} className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}
