/** @studio-id fp2jfh3184znk6v5 */
import { useState } from 'react';
import { choice } from '@/systems/uads/components/button';
import { Frame } from '@/systems/uads/components/figure';
import { Mark, StudioMark } from '@/systems/uads/components/mark';
import { body, caption, heading, listed, name, small } from '@/systems/uads/components/type';
import { cellsOf, DOTS, empties, type Holds, holds, PixelLetter } from './_components/letters';

// The four-pixel mark was one letter. This is the rule behind it, and what else it makes: a letter in braille, drawn in the same pixels,
// with one thing in a place the letter leaves empty.

const family = [
  { who: 'Patrick Morgan', says: 'A P, and nothing else.', draws: <Mark framed={false} className="size-[15rem]" /> },
  { who: 'Design Studio', says: 'A D, with a cursor in the place it leaves empty.', draws: <StudioMark className="size-[15rem]" /> },
];

export default function MarksFromPixels() {
  const [letter, setLetter] = useState('s');
  const [held, setHeld] = useState<Holds>('circle');
  const [place, setPlace] = useState<number | null>(null);
  const free = empties(letter);
  const at = place !== null && free.includes(place) ? place : (free[0] ?? null);
  const drawn = { letter, held, at };
  const label = `${letter.toUpperCase()} in braille${held !== 'nothing' && at !== null ? `, with a ${held}` : ''}`;
  return (
    <main className="min-h-screen bg-background px-6 pt-14 pb-20 text-foreground sm:px-10 lg:px-20 lg:pt-20 lg:pb-24">
      <header className="mb-14 grid gap-x-10 gap-y-4 lg:grid-cols-12 lg:items-end">
        <h1 className={`${heading} lg:col-span-7`}>Marks from pixels</h1>
        <p className={`${body} lg:col-span-5`}>One rule makes a family of marks: a letter in braille, in square pixels, five units wide and two apart. Where the letter leaves a place empty, one thing may go in it.</p>
      </header>

      <section className="grid gap-8 md:grid-cols-2">
        {family.map(f => (
          <figure key={f.who}>
            <Frame dots className="grid h-72 place-items-center">{f.draws}</Frame>
            <figcaption className="mt-4"><p className={name}>{f.who}</p><p className={`${body} mt-1`}>{f.says}</p></figcaption>
          </figure>
        ))}
      </section>

      <section className="mt-16 border-t border-(--line) pt-10">
        <h2 className={name}>Any letter</h2>
        <div className="mt-7 grid gap-x-10 gap-y-8 lg:grid-cols-2">
          <div>
            <ul className="grid grid-cols-6 border-t border-l border-(--line) sm:grid-cols-9 lg:grid-cols-7">
              {Object.keys(DOTS).map(l => (
                <li key={l} className="border-r border-b border-(--line)">
                  <button type="button" aria-pressed={l === letter} aria-label={l.toUpperCase()} onClick={() => { setLetter(l); setPlace(null); }} className="grid w-full cursor-pointer place-items-center pt-3 pb-2 transition-colors hover:bg-(--stock) hover:text-(--on-stock) focus-visible:-outline-offset-2! aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">
                    <PixelLetter letter={l} held="nothing" at={null} full className="h-12" />
                    <span className={`${listed} mt-1`}>{l.toUpperCase()}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className={`${small} mt-7 mb-3`}>In the empty place</p>
            <div role="group" aria-label="In the empty place" className="grid grid-cols-3 border-t border-l border-(--line)">
              {holds.map(h => <button key={h} type="button" aria-pressed={h === held} disabled={!free.length} onClick={() => setHeld(h)} className={`${choice} cursor-pointer border-r border-b capitalize disabled:cursor-default disabled:opacity-40`}>{h}</button>)}
            </div>
          </div>
          <figure className="flex flex-col">
            <Frame dots className="grid min-h-[22rem] flex-1 place-items-center">
              <PixelLetter {...drawn} label={label} onPlace={held === 'nothing' ? undefined : setPlace} className="h-[14rem]" />
            </Frame>
            <div className="mt-6 flex items-center gap-6">
              <span className="grid size-20 place-items-center rounded-[22%] bg-[#1b1510] text-[#f4eee4]"><PixelLetter {...drawn} className="h-12" /></span>
              <span className="grid size-20 place-items-center rounded-[22%] border border-black/10 bg-[#fdfcf9] text-[#1b1510]"><PixelLetter {...drawn} className="h-12" /></span>
              <PixelLetter {...drawn} className="h-6" />
              <span className={`${caption} ml-auto`}>{label}, {cellsOf(letter).length === 1 ? 'one pixel' : `${cellsOf(letter).length} pixels`}</span>
            </div>
          </figure>
        </div>
      </section>
    </main>
  );
}
