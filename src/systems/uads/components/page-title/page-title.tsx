import type { ReactNode } from 'react';
import { serif, statement } from '../type';

// How a page opens: what it is, then one line under it, in roman a shade lighter, which reads more easily at length than italic. It's the same size whether it's a word or a sentence, so going from page to
// page only the words change. A phone's size follows its width, so a title breaks in the same places on each.
// A page can set the space over it (--section), between its lines (--title-lines), to the line under it (--title-gap), and after it (--opening).

export function PageTitle({ title, children, action }: { title: ReactNode; /** The line under it. */ children: ReactNode; /** The one thing to do from here. It's beside the line, and ends where the page does. */ action?: ReactNode }) {
  return (
    <header className="pt-(--section) pb-(--opening)">
      <h1 className={`${statement} -ml-[0.03em] text-[clamp(2.5rem,11.25vw,3rem)] leading-[var(--title-lines,1.12)] [text-box:trim-start_cap_alphabetic] md:text-[clamp(3.5rem,5.6vw,5rem)]`}>{title}</h1>
      <div className="mt-(--title-gap,1rem) flex justify-between gap-x-10 gap-y-7 max-lg:flex-col lg:mt-(--title-gap,1.25rem) lg:items-center">
        <p className={`${serif} max-w-[46em] max-md:text-pretty text-[1.25rem] leading-[1.4] text-muted-foreground md:text-[1.5rem]`}>{children}</p>
        {action && <div className="shrink-0 lg:-my-2">{action}</div>}
      </div>
    </header>
  );
}
