/** @studio-id tac30vmg75085pfz */
import { body, heading, name, small } from '@/systems/uads/components/type';
import { CHOSEN, finalists } from '../_components/logo/finalists';
import { Mark, marks, type Idea } from '../_components/logo/marks';

const ideas: [Idea, string, string][] = [
  ['braille', 'The D in braille', 'Three pixels and an empty place, and what could go there.'],
  ['screen', 'Designing and coding', 'Cursors, handles, curves, brackets, prompts, frames.'],
  ['studio', 'A place to work', 'Roofs that face north for even light, windows, doors.'],
  ['letter', 'A letter, built', 'A D made of parts, cut, stepped or turned.'],
  ['wing', 'Wings', 'Feathers set in order, as Daedalus set his.'],
  ['maker', 'The maker and the tools', 'Dividers, lamps, easels, a hand, an eye.'],
  ['shapes', 'Plain shapes, put together', 'The square, the quarter and the circle, with nothing to name.'],
];
const chosen = new Set([CHOSEN, ...finalists.map(f => f.id)]);

export default function Ideas() {
  return (
    <main className="min-h-screen bg-background px-6 pt-14 pb-20 text-foreground sm:px-10 lg:px-20 lg:pt-20 lg:pb-24">
      <header className="mb-14 grid gap-x-10 gap-y-4 lg:grid-cols-12 lg:items-end">
        <h1 className={`${heading} lg:col-span-7`}>Every idea for the mark</h1>
        <p className={`${body} lg:col-span-5`}>{marks.length} drawings, each in one color, large and at the size of a browser tab. A number belongs to one drawing for good. The ones on sand are the finalists, and {CHOSEN} is the mark.</p>
      </header>
      {ideas.map(([idea, title, says]) => (
        <section key={idea} className="border-t border-(--line) py-9">
          <div className="mb-7 flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h2 className={name}>{title}</h2>
            <p className={body}>{says}</p>
          </div>
          <ul className="grid grid-cols-2 border-t border-l border-(--line) sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {marks.filter(m => m.idea === idea).map(m => (
              <li key={m.id} className={`relative border-r border-b border-(--line) p-4 ${chosen.has(m.id) ? 'bg-(--stock) text-(--on-stock)' : ''}`}>
                <Mark of={m} className="mx-auto block w-4/5 max-w-32" />
                <Mark of={m} size={22} className="absolute top-2 right-2" />
                <p className={`${small} mt-3 ${chosen.has(m.id) ? 'text-inherit!' : ''}`}>{m.id}. {m.name}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
