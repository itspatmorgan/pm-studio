/** @studio-id xz41zx21qj2hjt72 */
import type { ReactNode } from 'react';
import { Frame } from '@/systems/uads/components/figure';
import { CURSOR, StudioMark } from '@/systems/uads/components/mark';
import { body, caption, heading, name } from '@/systems/uads/components/type';
import { Head, Tile } from '../_components/logo/head';

// The mark as it's drawn: five units to a pixel, two between them, and every corner of the cursor on a half unit.
function Drawing() {
  const lines = Array.from({ length: 17 }, (_, i) => i - 3);
  return (
    <svg viewBox="-3 -1.5 16.5 16.5" role="img" aria-label="Three pixels and a cursor on a grid of units" className="block w-full">
      <g stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {lines.map(n => <path key={n} vectorEffect="non-scaling-stroke" d={`M${n} -3V17M-4 ${n}H16`} />)}
      </g>
      <g fill="currentColor">
        <path d="M0 0h5v5H0ZM7 0h5v5H7ZM7 7h5v5H7Z" />
        <path transform="translate(5.5 6.5)" d={CURSOR} />
      </g>
    </svg>
  );
}

function Part({ title, says, children }: { title: string; says: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-14 gap-y-7 border-t border-(--line) py-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div>
        <h2 className={name}>{title}</h2>
        <p className={`${body} mt-3`}>{says}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function TheMark() {
  return (
    <main className="min-h-screen bg-background px-6 pt-14 pb-20 text-foreground sm:px-10 lg:px-20 lg:pt-20 lg:pb-24">
      <header className="mb-14 grid gap-x-10 gap-y-4 lg:grid-cols-12 lg:items-end">
        <h1 className={`${heading} lg:col-span-7`}>The Design Studio mark</h1>
        <p className={`${body} lg:col-span-5`}>A D in braille, in the same pixels as the P that stands for me. Braille leaves one place empty, and the person making something takes it.</p>
      </header>
      <Part title="How it’s drawn" says="A pixel is five units and the space between two is two, as in my own mark. The cursor’s corners are all on half units. It points where the pixels point.">
        <div className="grid gap-8 md:grid-cols-2">
          <Frame className="overflow-hidden"><Drawing /></Frame>
          <Frame dots className="grid place-items-center max-md:py-10"><StudioMark className="w-full" /></Frame>
        </div>
      </Part>
      <Part title="In the site’s head" says="Beside my mark, at the same size, with the envelope and the light. The cursor clicks and the pixels answer. The envelope opens and the light starts its eclipse.">
        <div className="grid gap-3"><Head mode="light"><StudioMark label="" className="size-10" /></Head><Head mode="dark"><StudioMark label="" className="size-10" /></Head></div>
      </Part>
      <Part title="Everywhere else" says="One color on any ground. It holds down to the size of a browser tab.">
        <div className="flex flex-wrap items-end gap-x-14 gap-y-8">
          <figure>
            <div className="flex gap-3"><Tile><StudioMark label="" className="size-28 shrink-0" /></Tile><Tile dark><StudioMark label="" className="size-28 shrink-0" /></Tile></div>
            <figcaption className={`${caption} mt-3`}>App icon</figcaption>
          </figure>
          <figure>
            <span className="-ml-2 flex items-center text-[40px] font-medium tracking-[-0.025em] whitespace-nowrap"><StudioMark label="" className="mr-0.5 size-20" />Design Studio</span>
            <figcaption className={`${caption} mt-3`}>With the name</figcaption>
          </figure>
          <figure>
            <span className="flex h-9 w-44 items-center gap-1 border border-(--line) px-2 text-[13px]"><StudioMark label="" className="size-7" />Design Studio</span>
            <figcaption className={`${caption} mt-3`}>Browser tab</figcaption>
          </figure>
        </div>
      </Part>
    </main>
  );
}
