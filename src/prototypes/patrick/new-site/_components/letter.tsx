import { useCallback, useRef, type ReactNode } from 'react';
import { Alters, PassageDrawing, passages, type Scene } from '@/systems/paper/components/ovid';
import { Caption } from '@/systems/paper/components/figure';
import { Prose } from '@/systems/paper/components/prose';
import { wide } from '@/systems/paper/components/section';
import { useReduced } from '@/systems/paper/components/theme-hooks';
import { caption, heading } from '@/systems/paper/components/type';
import styles from './letter.module.css';

// The About page's parts that aren't its words. The words tell his story in his order and the drawings tell Daedalus's in Ovid's, small
// in the margin beside the part of his they answer, on the thread that runs down it. Three are drawn across the page: the labyrinth he
// starts in, the line the two stories share, and the way out.

const embedded = () => typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';

/** The three things he's been, one at a time. */
export function Roles() {
  const still = useReduced() || embedded();
  const role = (i: number, words: string) => <span className={still ? undefined : styles.role} style={{ animationDelay: `${0.35 + i * 0.75}s` }}>{words}</span>;
  return (
    <>
      I’ve been {role(0, 'a brand strategist,')} {role(1, 'a software engineer')} and {role(2, 'a product designer.')}
    </>
  );
}

/** A turn of his story: its words in the page's column, and in the margin beside them the part of Daedalus's it answers, on the thread.
 *  On a page with no margin the drawing comes first, small, over the words. */
export function Beat({ of, children }: { of?: Scene; children: ReactNode }) {
  return (
    <div className={`${wide} mt-[2.4em] grid lg:grid-cols-[1fr_minmax(0,var(--prose))_1fr] lg:gap-x-12`}>
      {of && <Bead of={of} />}
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">
        <Prose>{children}</Prose>
      </div>
    </div>
  );
}

/** One drawing on the thread: small, on paper of its own so the thread passes behind it, with Ovid's line under it. */
function Bead({ of }: { of: Scene }) {
  const { says, line } = passages[of];
  return (
    <figure className="mx-auto mb-8 w-full max-w-[17rem] lg:col-start-1 lg:row-start-1 lg:mx-0 lg:mb-0 lg:ml-auto lg:w-[13.5rem] lg:pt-1">
      <div data-knot className="relative h-[9.5rem] bg-background">
        <PassageDrawing of={of} />
      </div>
      <figcaption className={`${caption} mt-3 text-[13px] leading-[1.4]`}>
        {says}
        <span className="mt-1 block not-italic">Ovid, {line}</span>
      </figcaption>
    </figure>
  );
}

/** A part of the story drawn across the page, with Ovid's line under it. `knot` puts the thread's end on it: `door` where it leaves the
 *  labyrinth, `last` where it's let go. */
export function Drawn({ of, knot }: { of: Scene; knot?: 'door' | 'last' }) {
  const { says, line, tall } = passages[of];
  return (
    <figure className="mt-(--item)">
      <div className={`relative ${tall}`}>
        <PassageDrawing of={of} />
        {knot === 'door' && <span data-knot className="absolute bottom-[3%] left-1/2 size-px" />}
        {knot === 'last' && <span data-knot className="absolute top-[30%] left-[16%] size-px" />}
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
