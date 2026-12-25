/** @studio-id n0x94yt9cvxgk915 */
import type { ReactNode } from 'react';
import { MailButton, ThemeToggle } from '@/systems/uads/components/site-shell';
import { Mark as Pixels } from '@/systems/uads/components/mark';
import { Frame } from '@/systems/uads/components/figure';
import { body, caption, heading, name, small } from '@/systems/uads/components/type';
import { finalists, type Finalist } from '../_components/logo/finalists';
import { Mark, mark } from '../_components/logo/marks';
import motion from '../_components/logo/motion.module.css';

// In the head, a mark's ink is 17px, which makes a pixel of the braille D's 7px, the size of one in his mark.
const IN_HEAD = 17 / 0.72;

/** The end of the site's running head, with the mark between the envelope and the light. */
function Head({ of, mode }: { of: Finalist; mode: 'light' | 'dark' }) {
  const square = 'grid! w-16 shrink-0 place-items-center border-l border-(--line)';
  return (
    <div data-color-mode={mode} style={{ colorScheme: mode }} className="paper-theme flex h-16 border border-(--line) bg-background text-foreground">
      <span className="grid w-16 place-items-center border-r border-(--line)"><Pixels framed={false} className="size-10" /></span>
      <span className="flex-1" />
      <MailButton href="mailto:pm@itspatmorgan.com" className={square} />
      <button type="button" aria-label="See this page in Design Studio" className={`${square} ${motion.plays}`}><Mark of={mark(of.id)} size={IN_HEAD} className={motion[`m${of.id}`]} /></button>
      <ThemeToggle className={square} />
    </div>
  );
}

const Tile = ({ dark, children }: { dark?: boolean; children: ReactNode }) => (
  <span className={`grid size-24 place-items-center rounded-[22%] ${dark ? 'bg-[#1b1510] text-[#f4eee4]' : 'border border-black/10 bg-[#fdfcf9] text-[#1b1510]'}`}>{children}</span>
);

export default function Finalists() {
  return (
    <main className="min-h-screen bg-background px-6 pt-14 pb-20 text-foreground sm:px-10 lg:px-20 lg:pt-20 lg:pb-24">
      <header className="mb-14 grid gap-x-10 gap-y-4 lg:grid-cols-12 lg:items-end">
        <h1 className={`${heading} lg:col-span-7`}>Six marks, where they’d live</h1>
        <p className={`${body} lg:col-span-5`}>Each one large, in the site’s running head, as an app icon, in a browser tab and beside the name. The strongest is first, and the last is here from the round before.</p>
      </header>
      {finalists.map(f => {
        const m = mark(f.id);
        return (
          <section key={f.id} className="grid gap-x-14 gap-y-8 border-t border-(--line) py-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <div>
              <h2 className={name}>{m.name}</h2>
              <p className={`${small} mt-2`}>Number {m.id}</p>
              <p className={`${body} mt-4`}>{f.idea}</p>
              <p className={`${body} mt-4`}><span className="text-foreground">Pointed at:</span> {f.moves}</p>
              <p className={`${body} mt-4`}><span className="text-foreground">The doubt:</span> {f.doubt}</p>
            </div>
            <div className="grid gap-x-10 gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <Frame dots className={`${motion.plays} grid min-h-[20rem] place-items-center`}><Mark of={m} size={260} label={m.name} className={motion[`m${f.id}`]} /></Frame>
              <div className="flex flex-col justify-between gap-8">
                <div>
                  <Head of={f} mode="light" />
                  <div className="mt-3"><Head of={f} mode="dark" /></div>
                  <p className={`${caption} mt-3`}>Between the envelope and the light</p>
                </div>
                <div className="flex flex-wrap gap-x-10 gap-y-6">
                  <figure>
                    <div className="flex gap-3"><Tile><Mark of={m} size={74} /></Tile><Tile dark><Mark of={m} size={74} /></Tile></div>
                    <figcaption className={`${caption} mt-3`}>App icon</figcaption>
                  </figure>
                  <figure className="flex flex-col justify-between gap-3">
                    <span className="flex h-9 w-44 items-center gap-2 border border-(--line) px-3 text-[13px]"><Mark of={m} size={20} />Design Studio</span>
                    <span className="-ml-1 flex items-center gap-1.5 text-[26px] font-medium tracking-[-0.02em] whitespace-nowrap"><Mark of={m} size={42} />Design Studio</span>
                    <figcaption className={caption}>Browser tab, and with the name</figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </main>
  );
}
