/** @studio-id vqscxbcrzc3n7nbt */
import { CropMarks } from '@/systems/uads/components/dividing-field';
import { FeatherFall } from '@/systems/uads/components/feather-fall';
import { Cast } from '@/systems/uads/components/hatch';
import { inks } from '@/systems/uads/components/ink';
import { Mark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { PrincipleDrawing, principles } from '@/systems/uads/components/principle-drawing';
import { caption } from '@/systems/uads/components/type';
import { Wings } from '@/systems/uads/components/wings';
import { Entry, Sheet } from '../_components/sheet';

export default function Drawings() {
  return (
    <Sheet title="Drawings" says="Line work that moves once, or under a hand. It comes from one story: Daedalus, who set his mind to unknown arts and built wings.">
      <Entry name="Mark" code="Mark" says="Four pixels that hold together at any size."><div className="flex items-end gap-10"><Mark framed={false} className="size-32" /><Mark framed={false} className="size-16" /><Mark framed={false} className="size-8" /></div></Entry>
      <Entry name="Portrait" code="PrintedPortrait" says="A print in brown and sand at rest. His photo in color under the pointer."><div className="relative w-72"><Cast hatch="cross" /><div className="relative border border-(--pen)"><PrintedPortrait alt="Patrick Morgan" className="aspect-square" /></div></div></Entry>
      <Entry name="Feathers" code="FeatherFall" says="One falls as Home opens, passes into the portrait, rests on his shoulder a moment, and comes apart."><div className="grid grid-cols-3 gap-10">{[[3.6, 'It crosses into the photo'], [7.4, 'It lands'], [8.8, 'It comes apart']].map(([at, says]) => <div key={at}><section className="pt-28"><div className="relative"><div className="border border-(--pen)"><PrintedPortrait alt="Patrick Morgan" className="aspect-square" /></div><FeatherFall at={Number(at)} /></div></section><p className={`${caption} mt-4`}>{says}</p></div>)}</div></Entry>
      <Entry name="Wings" code="Wings, Passage" says="Each page but the Colophon ends on a part of the story, with the line it’s from."><div className="h-[420px]"><Wings at={0.8} /></div></Entry>
      <Entry name="Principles" code="PrincipleDrawing" says="One idea, in as few lines as it takes."><ul className="grid grid-cols-4 gap-5">{[34, 5, 27, 22].map(i => <li key={i}><PrincipleDrawing i={i} className="grid aspect-square place-items-center border border-(--line)" /><p className={`${caption} mt-3`}>{principles[i].title}</p></li>)}</ul></Entry>
      <Entry name="Essay art" code="PatternArt" says="One for every essay, from Pattern Engine, in the two inks."><div className="grid grid-cols-3 gap-5">{[['harmonograph', 164], ['ridgelines', 801], ['attractor', 218]].map(([p, s]) => <div key={p} className="relative aspect-[1200/630] overflow-hidden border border-(--line)"><PatternArt visual={{ pattern: String(p), seed: Number(s) }} colors={inks} /></div>)}</div></Entry>
      <Entry name="Crop marks" code="CropMarks" says="On one drawing to a page, at most."><div className="px-6 py-4"><div className="relative h-44 border border-(--line)"><CropMarks /></div></div></Entry>
    </Sheet>
  );
}
