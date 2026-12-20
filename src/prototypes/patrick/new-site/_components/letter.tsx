import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PassageDrawing, passages, type Scene } from '@/systems/paper/components/ovid';
import { Caption } from '@/systems/paper/components/figure';
import { Prose } from '@/systems/paper/components/prose';
import { wide } from '@/systems/paper/components/section';
import { useReduced } from '@/systems/paper/components/theme-hooks';
import { caption, heading, small } from '@/systems/paper/components/type';
import styles from './letter.module.css';

// The About page's parts that aren't its words. The words tell his story in his order, and the drawings tell Daedalus's in Ovid's, each
// one a step in making the wings, until the two meet at the line they share. What's in the margin is the detail the words leave out.

const embedded = () => typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';

/** True once it has been on screen, and from the start for someone who asked for less motion or a picture of the page. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useReduced();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || embedded()) return setSeen(true);
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), watch.disconnect()), { threshold: 0.5 });
    watch.observe(el);
    return () => watch.disconnect();
  }, [reduced]);
  return [ref, seen] as const;
}

/** The three things he's been, one at a time, and then the one line they make. */
export function Roles() {
  const still = useReduced() || embedded();
  const role = (i: number, words: string) => <span className={still ? undefined : styles.role} style={{ animationDelay: `${0.35 + i * 0.75}s` }}>{words}</span>;
  return (
    <>
      I’ve been {role(0, 'a brand strategist,')} {role(1, 'a software engineer')} and {role(2, 'a product designer.')}
    </>
  );
}

/** Words to be read, in the page's column, with room for notes in its margin. */
export const Words = ({ children }: { children: ReactNode }) => <div className={wide}><Prose>{children}</Prose></div>;

/** A paragraph with what's beside it: in the margin on a wide page, as Tufte sets his notes, and under it on anything narrower. */
export function Said({ note, children }: { note?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <p>{children}</p>
      {note && <aside className={`${caption} mt-3 border-l border-(--line) pl-4 xl:absolute xl:top-[0.35em] xl:left-[calc(100%+3rem)] xl:mt-0 xl:w-[13rem] xl:border-0 xl:pl-0`}>{note}</aside>}
    </div>
  );
}

/** Notes on one paragraph, one under the other. */
export const Notes = ({ children }: { children: ReactNode }) => <span className="flex flex-col gap-3">{children}</span>;

/** One part of the story, drawn across the page, with Ovid's line under it in plain English and where it is in the Latin. */
export function Drawn({ of }: { of: Scene }) {
  const { says, line, tall } = passages[of];
  return (
    <figure className="my-(--item)">
      <div className={`relative ${tall}`}><PassageDrawing of={of} /></div>
      <div className={wide}><Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses {line}</span>}>{says}</Caption></div>
    </figure>
  );
}

/** The line the two stories share, in Latin and then in English, over the drawing of the way out. */
export function Line() {
  const [ref, seen] = useSeen<HTMLQuoteElement>();
  return (
    <figure className="my-(--item)">
      <blockquote ref={ref} className={`${wide} text-center ${styles.line} ${seen ? styles.seen : ''}`}>
        <p lang="la" className={`${heading} mx-auto max-w-[18em] italic`}>Et ignotas animum dimittit in artes, naturamque novat.</p>
        <p className={`${styles.english} mt-5 font-serif text-[1.25rem] leading-[1.35] text-muted-foreground italic md:text-[1.5rem]`}>He sets his mind to unknown arts, and alters nature.</p>
      </blockquote>
      <div className={`relative mt-6 ${passages.out.tall}`}><PassageDrawing of="out" /></div>
      <div className={wide}><Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses VIII.188–189</span>}>The thread finds the door, and past the walls it flies</Caption></div>
    </figure>
  );
}

type Photo = { src: string; alt: string; /** Width over height, as it was taken. */ shape: number };
/** Photos side by side at one height, none of them cropped. On a phone they go one under the other. */
export function Photos({ of }: { of: Photo[] }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row md:gap-5">
      {of.map(p => (
        <div key={p.src} className="min-w-0 sm:basis-0" style={{ flexGrow: p.shape }}>
          <img src={p.src} alt={p.alt} loading="lazy" className="block w-full" style={{ aspectRatio: p.shape }} />
        </div>
      ))}
    </div>
  );
}

export type KindWord = { name: string; role: string; quote: string };
/** What people in the community have said, in their words. */
export function KindWords({ of }: { of: KindWord[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
      {of.map(w => (
        <li key={w.name} className="border-t border-(--line) pt-5">
          <blockquote className="font-serif text-[1.125rem] leading-[1.45] text-pretty">{w.quote}</blockquote>
          <p className={`${small} mt-4`}><span className="text-foreground">{w.name}</span>, {w.role}</p>
        </li>
      ))}
    </ul>
  );
}
