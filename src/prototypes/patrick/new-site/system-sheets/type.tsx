/** @studio-id xcrat2fgwp1z9vrx */
import type { ReactNode } from 'react';
import { Prose } from '@/systems/paper/components/prose';
import { body, caption, heading, intro, listed, name, serif, small, statement } from '@/systems/paper/components/type';
import { Entry, Sheet } from '../_components/sheet';

const Size = ({ children }: { children: ReactNode }) => <p className={`${small} mt-3`}>{children}</p>;

export default function Type() {
  return (
    <Sheet title="Newsreader says it, Geist explains it" says="Take a size from here before setting one. If something seems to need a size in between, use the nearer one.">
      <Entry name="Page title" code="PageTitle" says="One to a page, with one line in italic under it.">
        <p className={`${statement} text-[5rem] leading-[1.02]`}>50 principles for makers</p>
        <p className={`${serif} mt-4 text-[1.5rem] leading-[1.35] italic`}>Learned over a lifetime of creative work.</p>
        <Size>80 and 24px. On a phone, 48 and 20</Size>
      </Entry>
      <Entry name="Headline" code="heading" says="A part of a page, or someone’s words set large.">
        <p className={heading}>The agent writes rules that people can read and change</p>
        <Size>48px. On a phone, 32</Size>
      </Entry>
      <Entry name="Bar" code="Section, Block" says="The name on a hatched bar.">
        <p className={`${serif} text-[2.5rem] leading-none tracking-[-0.02em]`}>Independent projects</p>
        <Size>40px. On a phone, 28</Size>
      </Entry>
      <Entry name="Name" code="name" says="A thing that has its own description.">
        <p className={name}>Rua dos Azulejos</p>
        <Size>24px</Size>
      </Entry>
      <Entry name="Name in a list" code="listed" says="One of many, in rows.">
        <p className={listed}>Inside My AI Prototyping Environment</p>
        <Size>20px</Size>
      </Entry>
      <Entry name="Reading" code="Prose" says="Anything read from top to bottom. Its width comes with it.">
        <div className="-ml-px w-(--prose)"><Prose><p>In high school, that was choir, a cappella, and musical theater. In college, it was philosophy, studying abroad in Spain and Chile, and performing music and theater whenever I could.</p></Prose></div>
        <Size>21px at 608px wide, about 70 characters to a line. On a phone, 19</Size>
      </Entry>
      <Entry name="Caption" code="caption" says="Under a figure. It names what’s on screen.">
        <p className={caption}>18:23, the light turns gold</p>
        <Size>15px italic</Size>
      </Entry>
      <Entry name="Introduction" code="intro" says="What opens a part, in Geist.">
        <p className={`${intro} max-w-[60ch]`}>JupiterOne helps security teams search everything in their cloud. As lead designer, I made its query language approachable.</p>
        <Size>17px</Size>
      </Entry>
      <Entry name="Description" code="body" says="Links and buttons that stand alone are this size too.">
        <p className={`${body} max-w-[60ch]`}>A generative art engine I designed and built. It draws an original piece for every essay I publish.</p>
        <Size>15px</Size>
      </Entry>
      <Entry name="Small" code="small" says="Dates, counts, and what’s on a control.">
        <p className={small}>October 21, 2026</p>
        <Size>14px</Size>
      </Entry>
    </Sheet>
  );
}
