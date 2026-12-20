/** @studio-id h0j5zczw2z9t90s4 */
import { Quote } from '@/systems/paper/components/case-study';
import { Caption, Detail, Details, Frame, Press } from '@/systems/paper/components/figure';
import { inks } from '@/systems/paper/components/ink';
import { MediaCard, MediaRow } from '@/systems/paper/components/media-card';
import { PageTitle } from '@/systems/paper/components/page-title';
import { PatternArt } from '@/systems/paper/components/pattern-engine';
import { PrincipleDrawing } from '@/systems/paper/components/principle-drawing';
import { Item } from '@/systems/paper/components/section';
import { WorkCard } from '@/systems/paper/components/work-card';
import { Entry, Sheet } from '../_components/sheet';
import { features } from '../_data/site';

const art = (pattern: string, seed: number) => <PatternArt visual={{ pattern, seed }} colors={inks} />;

export default function PageParts() {
  return (
    <Sheet title="Parts of a page" says="Name a thing before it’s seen, then show it working. Every figure has a caption that says what’s on screen, and never what to do.">
      <Entry name="Page title" code="PageTitle" says="Brings the space over and under it."><div className="-mt-(--section) -mb-(--opening)"><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div></Entry>
      <div className="-mx-10 py-14 [--sheet:1400px]">
        <Item
          first="page"
          name="Item"
          figure={<><Frame className="relative h-[440px] overflow-hidden">{art('harmonograph', 164)}</Frame><Caption controls={<Press onClick={() => {}}>Draw another</Press>}>Harmonograph, no. 164</Caption><Details>{[5, 27, 22].map(i => <Detail key={i} name="A closer look"><PrincipleDrawing i={i} className="grid aspect-[4/3] place-items-center" /></Detail>)}</Details></>}
        >
          A name and a line on the left, its figure on the right with a caption and its controls, and closer looks under it.
        </Item>
      </div>
      <Entry name="Work card" code="WorkCard" says="A case study, with its product moving in it."><div className="grid grid-cols-2 gap-9 pb-3"><WorkCard of="sublime-agents" /><WorkCard of="query-language" /></div></Entry>
      <Entry name="Media card" code="MediaCard" says="Something published elsewhere."><div className="grid grid-cols-3 gap-9">{features.slice(0, 3).map(f => <MediaCard key={f.title} {...f} />)}</div></Entry>
      <Entry name="Media row" code="MediaRow" says="The same, in a list."><ul className="border-b border-(--line)">{features.slice(0, 2).map(f => <li key={f.title} className="border-t border-(--line)"><MediaRow {...f} /></li>)}</ul></Entry>
      <Entry name="Quote" code="Quote" says="Someone’s published words, linked to where they said them."><div className="-mt-32 [&_figure]:border-0"><Quote by="Joe Salowitz, Product Designer at Sublime">“We have essentially replaced Figma with this at Sublime.”</Quote></div></Entry>
    </Sheet>
  );
}
