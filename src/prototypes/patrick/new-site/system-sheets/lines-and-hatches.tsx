/** @studio-id k6hy0js1v4wpggvw */
import { Frame } from '@/systems/paper/components/figure';
import { Block, Cast, Field, type Hatch } from '@/systems/paper/components/hatch';
import { body, name } from '@/systems/paper/components/type';
import { Entry, Sheet } from '../_components/sheet';

const key: [Hatch, string, string][] = [
  ['diagonal', 'Work', 'Principles: creation'],
  ['dots', 'Tools', 'Principles: technology'],
  ['grid', 'Independent projects', 'Principles: impact'],
  ['ruled', 'Writing', 'Principles: process'],
  ['cross', 'People', 'Principles: mindset'],
  ['plumes', 'Growth', 'Principles: growth'],
];

export default function LinesAndHatches() {
  return (
    <Sheet title="Lines, hatches and shadow" says="A technical drawing: square corners, hairlines, and texture in place of color. Leave room before adding a rule or a box.">
      <Entry name="Hairline" code="--line" says="One weight and one strength, for every frame, rule and control.">
        <div className="grid grid-cols-3 gap-8"><Frame className="h-36" /><Frame dots className="h-36" /><div className="grid content-evenly"><hr className="border-(--line)" /><hr className="border-(--line)" /><hr className="border-(--line)" /></div></div>
      </Entry>
      <Entry name="Hatches" code="Field" says="Each kind of thing has its own, and keeps it.">
        <ul className="grid grid-cols-3 gap-x-8 gap-y-9">{key.map(([hatch, is, also]) => <li key={hatch}><Field hatch={hatch} className="h-36 w-full" /><p className={`${name} mt-4`}>{is}</p><p className={`${body} mt-1`}>{also}</p></li>)}</ul>
      </Entry>
      <Entry name="Shadow" code="Cast" says="The only shadow on a page. For the few things that stand off it: the portrait, work cards, product demos.">
        <div className="grid grid-cols-3 gap-8 pb-4">{(['diagonal', 'cross'] as const).map(h => <div key={h} className="relative h-40"><Cast hatch={h} /><div className="relative size-full border border-(--line) bg-background" /></div>)}</div>
      </Entry>
      <div className="border-t border-(--line) py-9">
        <h2 className={name}>Bar</h2>
        <p className={`${body} mt-2 mb-8 max-w-[60ch]`}>Opens a part of a page: its name, and its hatch running off both edges of the paper.</p>
        <div className="-mx-20"><Block hatch="grid" title="Independent projects" /></div>
      </div>
    </Sheet>
  );
}
