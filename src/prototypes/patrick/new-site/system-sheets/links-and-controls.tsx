/** @studio-id f6nskbb67cwn27dg */
import type { ReactNode } from 'react';
import { button, choice, cornered, outlined, pick } from '@/systems/paper/components/button';
import { body, link, listed, name, nameLink, Out, rowLink, small } from '@/systems/paper/components/type';
import { ArrowExpand01Icon, HugeiconsIcon } from '@/systems/paper/libraries/icons';
import { inks } from '@/systems/paper/components/ink';
import { PatternArt } from '@/systems/paper/components/pattern-engine';
import { Entry, Sheet } from '../_components/sheet';

// Every state at once, so the ones that wait for a pointer or the keyboard are held.

const pointed = 'bg-(--stock)! text-(--on-stock)!';
const keyed = 'outline-2 outline-offset-3 outline-(--pen)';
const State = ({ is, children }: { is: string; children: ReactNode }) => <div><div className="flex min-h-11 items-center">{children}</div><p className={`${small} mt-3`}>{is}</p></div>;
const States = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-start gap-x-12 gap-y-6">{children}</div>;

export default function LinksAndControls() {
  return (
    <Sheet title="Links and controls" says="One underline, one black button to a section, and one outlined control for everything else. Sand means under the pointer, or chosen.">
      <Entry name="Link" code="link, nameLink" says="Always underlined. → stays on the site, ↗ leaves it.">
        <States>
          <State is="In words or alone"><a href="#essays" className={`${link} text-[15px]`}>All 193 essays →</a></State>
          <State is="Leaves the site"><a href="#github" className={`${link} inline-flex items-center gap-1 text-[15px]`}>GitHub <Out /></a></State>
          <State is="A name"><a href="#jupiter" className={`${name} ${nameLink}`}>JupiterOne</a></State>
          <State is="Under the pointer"><span className={`${name} ${nameLink} decoration-foreground!`}>JupiterOne</span></State>
        </States>
      </Entry>
      <Entry name="Linked row" code="rowLink" says="The whole row is the link, so the underline waits for the pointer.">
        <ul className="max-w-[40rem] border-b border-(--line)">
          {[['Build a Design OS', 'August 30, 2026', ''], ['I’m Building Again', 'August 9, 2026', 'underline']].map(([title, when, on]) => (
            <li key={title} className="border-t border-(--line)"><a href="#essay" className="group flex items-baseline justify-between py-4"><span className={`${listed} ${rowLink} ${on}`}>{title}</span><span className={small}>{when}</span></a></li>
          ))}
        </ul>
      </Entry>
      <Entry name="Button" code="Button" says="What the section most wants someone to do. One at most.">
        <States>
          <State is="44px high"><span className={button()}>Subscribe <Out /></span></State>
          <State is="Keyboard"><span className={`${button()} ${keyed}`}>Subscribe <Out /></span></State>
          <State is="At the foot of every page, 56px"><span className={button('large')}>Email me</span></State>
        </States>
      </Entry>
      <Entry name="Outlined" code="outlined" says="Everything else that’s pressed. 40px high.">
        <States>
          <State is="At rest"><button type="button" className={outlined}>Draw another</button></State>
          <State is="Under the pointer"><button type="button" className={`${outlined} ${pointed}`}>Draw another</button></State>
          <State is="Keyboard"><button type="button" className={`${outlined} ${pointed} ${keyed}`}>Draw another</button></State>
          <State is="Nowhere to go"><button type="button" disabled className={outlined}>← Newer</button></State>
        </States>
      </Entry>
      <Entry name="Corner" code="cornered, Opens" says="The way into the real thing, inside its frame’s edge.">
        <div className="relative h-52 max-w-[26rem] border border-(--line)"><span className={cornered}>Open the workbench <HugeiconsIcon icon={ArrowExpand01Icon} size={14} aria-hidden="true" /></span></div>
      </Entry>
      <Entry name="Choice" code="choice" says="One of a few in words. The one it’s on is in sand.">
        <div className="flex w-fit border border-(--line)">{['All', 'Featured', 'Design', 'Career'].map((c, i) => <button key={c} type="button" aria-pressed={!i} className={`${choice} px-5 not-last:border-r`}>{c}</button>)}</div>
      </Entry>
      <Entry name="Picture choice" code="pick" says="One of a few pictures. Sand would be lost, so it’s outlined.">
        <div className="grid max-w-[32rem] grid-cols-4 gap-3">
          {[['ridgelines', 801], ['harmonograph', 164], ['streamlines', 42], ['contours', 310]].map(([pattern, seed], i) => <button key={pattern} type="button" aria-label={String(pattern)} aria-pressed={i === 1} className={`${pick} aspect-square`}><PatternArt visual={{ pattern: String(pattern), seed: Number(seed) }} colors={inks} /></button>)}
        </div>
      </Entry>
      <p className={`${body} border-t border-(--line) pt-6`}>The keyboard’s place is a 2px line in the pen’s color, 3px off the edge, set once for everything in the theme.</p>
    </Sheet>
  );
}
