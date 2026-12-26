/** @studio-id n0x94yt9cvxgk915 */
import { Frame } from '@/systems/uads/components/figure';
import { body, caption, heading, name, small } from '@/systems/uads/components/type';
import { finalists } from '../_components/logo/finalists';
import { Head, Tile } from '../_components/logo/head';
import { Mark, mark } from '../_components/logo/marks';
import motion from '../_components/logo/motion.module.css';

// In the head, a mark's ink is 17px, which makes a pixel of the braille D's 7px, the size of one in his mark.
const IN_HEAD = 17 / 0.72;

export default function Finalists() {
  return (
    <main className="min-h-screen bg-background px-6 pt-14 pb-20 text-foreground sm:px-10 lg:px-20 lg:pt-20 lg:pb-24">
      <header className="mb-14 grid gap-x-10 gap-y-4 lg:grid-cols-12 lg:items-end">
        <h1 className={`${heading} lg:col-span-7`}>Six marks, where they’d live</h1>
        <p className={`${body} lg:col-span-5`}>Each one large, in the site’s running head, as an app icon, in a browser tab and beside the name. The first was chosen, then redrawn on its grid. The last is here from the round before.</p>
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
                  <Head mode="light" className={motion.plays}><Mark of={m} size={IN_HEAD} className={motion[`m${f.id}`]} /></Head>
                  <div className="mt-3"><Head mode="dark" className={motion.plays}><Mark of={m} size={IN_HEAD} className={motion[`m${f.id}`]} /></Head></div>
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
