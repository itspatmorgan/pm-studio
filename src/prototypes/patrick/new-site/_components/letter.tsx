import { useCallback, useRef, type ReactNode } from 'react';
import { Alters, PassageDrawing, passages, type Scene } from '@/systems/paper/components/ovid';
import { Caption } from '@/systems/paper/components/figure';
import { Prose } from '@/systems/paper/components/prose';
import { wide } from '@/systems/paper/components/section';
import { caption, heading, statement } from '@/systems/paper/components/type';
import styles from './letter.module.css';

// The About page's parts that aren't its words: three drawings of Daedalus's story across the page (the labyrinth, the line the two
// stories share, and the way out), and the words between them in one column.

/** How the letter opens, as a magazine sets a feature: what it is, the headline, the standfirst, and whose it is, all on the left edge
 *  of the words below. The headline may run past their right edge; nothing runs past their left. */
export function Opening({ title, standfirst, by, role }: { title: ReactNode; standfirst: ReactNode; by: ReactNode; role: ReactNode }) {
  return (
    <header className={`${wide} pt-(--section)`}>
      <div className="mx-auto max-w-(--prose)">
        <p className="border-t border-(--pen) pt-3 font-sans text-[12px] tracking-[0.14em] text-muted-foreground uppercase">About</p>
        <h1 className={`${statement} mt-8 text-[2.75rem] leading-[1.04] text-pretty md:mt-10 md:text-[3.75rem] lg:-mr-[10rem]`}>{title}</h1>
        <p className="mt-6 font-serif text-[1.25rem] leading-[1.4] text-pretty italic md:text-[1.4375rem]">{standfirst}</p>
        <p className="mt-8 flex flex-wrap justify-between gap-x-6 gap-y-1 border-y border-(--line) py-3 font-sans text-[13px] text-muted-foreground">
          <span className="text-foreground">{by}</span>
          <span>{role}</span>
        </p>
      </div>
    </header>
  );
}

/** Words to be read, in the page's one column, as an article sets them. */
export function Beat({ children, first }: { children: ReactNode; /** It opens the letter, its first line in small capitals. */ first?: boolean }) {
  return (
    <div className={`${wide} ${first ? `mt-12 md:mt-14 ${styles.first}` : 'mt-(--item)'}`}>
      <Prose>{children}</Prose>
    </div>
  );
}

/** A part of the story drawn across the page, with Ovid's line under it. */
export function Drawn({ of }: { of: Scene }) {
  const { says, line, tall } = passages[of];
  return (
    <figure className="mt-(--item)">
      <div className={`relative ${tall}`}>
        <PassageDrawing of={of} />
      </div>
      <div className={wide}>
        <Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses {line}</span>}>{says}</Caption>
      </div>
    </figure>
  );
}

/** The line the two stories share. The Latin is there with the feather; the English comes as it's taken apart. */
export function Line({ note }: { note: ReactNode }) {
  const latin = useRef<HTMLParagraphElement>(null);
  const english = useRef<HTMLParagraphElement>(null);
  const words = useCallback((k: number) => {
    const [la, en] = [latin.current, english.current];
    if (!la || !en) return;
    la.style.opacity = String(1 - Math.max(0, Math.min(1, (k - 0.55) / 0.3)) * 0.45);
    const e = Math.max(0, Math.min(1, (k - 0.5) / 0.3));
    en.style.opacity = String(e);
    en.style.transform = `translateY(${(1 - e) * 8}px)`;
  }, []);
  return (
    <section aria-label="The line from Ovid" className="mt-(--item)">
      <Alters words={words}>
        <blockquote className={`${wide} pt-[11svh] text-center md:pt-[13svh]`}>
          <p ref={latin} lang="la" className={`${heading} mx-auto max-w-[17em] italic`}>
            Et ignotas animum dimittit in artes, naturamque novat.
          </p>
          <p ref={english} className="mt-5 font-serif text-[1.25rem] leading-[1.35] text-muted-foreground italic opacity-0 md:text-[1.5rem]">
            He sets his mind to unknown arts, and alters nature.
          </p>
          <p className={`${caption} pointer-events-auto mt-4 text-[14px] not-italic`}>Ovid, Metamorphoses VIII.188–189 · {note}</p>
        </blockquote>
      </Alters>
    </section>
  );
}

/** His yearbook's half page, drawn, since there's no scan of it: the line, Nas, and Earthrise from Apollo 8. */
export function Yearbook() {
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label="A yearbook’s half page: the line from Ovid, a line from Nas, and the Earth rising over the Moon" className="mb-3 block w-full text-(--pen)">
      <defs>
        <clipPath id="yearbook-earth">
          <circle cx="226" cy="92" r="30" />
        </clipPath>
        <pattern id="yearbook-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect x="0.5" y="0.5" width="299" height="189" fill="var(--background)" stroke="var(--line)" />
      <text x="16" y="30" className="font-serif" fontSize="12.5" fontStyle="italic" fill="currentColor">
        Et ignotas animum dimittit in artes.
      </text>
      <text x="16" y="48" className="font-serif" fontSize="11" fill="currentColor" opacity="0.7">
        Ovid
      </text>
      <text x="16" y="82" className="font-serif" fontSize="12.5" fontStyle="italic" fill="currentColor">
        The world is yours.
      </text>
      <text x="16" y="100" className="font-serif" fontSize="11" fill="currentColor" opacity="0.7">
        Nas
      </text>
      {/* Earthrise: half the Earth lit, over the Moon's edge. */}
      <circle cx="226" cy="92" r="30" fill="var(--stock)" stroke="currentColor" />
      <g clipPath="url(#yearbook-earth)">
        <rect x="226" y="58" width="40" height="70" fill="url(#yearbook-hatch)" />
        <path d="M 204 80 q 10 -8 18 0 t 14 4 M 208 100 q 8 6 16 -2" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </g>
      <path d="M 150 190 Q 226 138 300 156 L 300 190 Z" fill="var(--background)" stroke="currentColor" />
      <path d="M 180 170 q 6 -3 12 0 M 236 160 q 5 -2 10 0 M 262 172 q 4 -2 8 0" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <text x="16" y="176" className="font-sans" fontSize="9" fill="currentColor" opacity="0.6">
        Apollo 8, 1968
      </text>
    </svg>
  );
}
