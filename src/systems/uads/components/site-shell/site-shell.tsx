import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLink } from '../provider';
import { HugeiconsIcon, Mail01Icon } from '../../libraries/icons';
import { Button } from '../button';
import { Mark } from '../mark';
import { wide } from '../section';
import { scrollParent, useDark, useIsomorphicLayoutEffect } from '../theme-hooks';
import { link, Out, serif, statement } from '../type';
import styles from './site-shell.module.css';

// What every page has around it: a running head with the few places there are, and a foot that asks one thing.

export const social = {
  newsletter: 'https://www.unknownarts.com',
  linkedin: 'https://www.linkedin.com/in/itspatmorgan',
  x: 'https://x.com/itspatmorgan',
  github: 'https://github.com/itspatmorgan',
};
const EMAIL = 'mailto:pm@itspatmorgan.com';
const ways = [['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const;

export type Page = { id: string; name: string; /** Its view in the prototype. */ to: string };

// The running head is ruled like the rest of the page: his mark in a square at one end, the light in a square at the other, and the
// places between them. On a phone the places have a row of their own, which is the part that stays as the page is scrolled. Writing to him isn't a place, so it's in a box of its own, as the light is. One pen line marks the place you're in. It goes to the name you point at, and comes back.

type Span = { x: number; w: number };

function Places({ pages, current }: { pages: Page[]; current?: string }) {
  const Link = useLink();
  const nav = useRef<HTMLElement>(null);
  const [here, setHere] = useState<Span | null>(null);
  const [over, setOver] = useState<Span | null>(null);
  const span = (el: HTMLElement | null | undefined): Span | null => (el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  useIsomorphicLayoutEffect(() => {
    const el = nav.current;
    if (!el) return;
    const measure = () => setHere(span(el.querySelector<HTMLElement>('[aria-current=page]')));
    measure();
    const sized = new ResizeObserver(measure);
    for (const name of el.querySelectorAll('a')) sized.observe(name);
    sized.observe(el);
    return () => sized.disconnect();
  }, [current]);
  const at = over ?? here;
  // Where it was last, so that with nowhere to go back to it fades where it is.
  const last = useRef<Span>({ x: 0, w: 0 });
  const [drawn, setDrawn] = useState(0);
  const shown = useRef(false);
  // Each page has its own head, so a new one opens with its line already in place: drawn by the stylesheet under the current place until
  // it's measured, so it's there in the page's HTML too, before scripts run. Only what happens after that moves.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setSettled(true)); });
    return () => cancelAnimationFrame(frame);
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (at && !shown.current && settled) setDrawn(n => n + 1);
    shown.current = !!at;
    if (at) last.current = at;
  }, [at, settled]);
  const line = at ?? last.current;
  const point = (e: { currentTarget: HTMLElement }) => setOver(span(e.currentTarget));
  const follows = { onPointerEnter: point, onFocus: point };
  return (
    <nav ref={nav} aria-label="Main" data-measured={here ? '' : undefined} onPointerLeave={() => setOver(null)} onBlur={() => setOver(null)} className={`${styles.places} ${serif} relative flex flex-1 items-stretch justify-between px-3 max-sm:order-last max-sm:h-12 max-sm:basis-full max-sm:border-t max-sm:border-(--line) text-[0.9375rem] sm:justify-end sm:text-[1rem] sm:px-3 md:text-[1.125rem]`}>
      {pages.map(p => <Link key={p.id} to={p.to} aria-current={current === p.id ? 'page' : undefined} className={styles.place} {...follows}><span>{p.name}</span></Link>)}
      <span aria-hidden="true" className={styles.line} data-on={at ? '' : undefined} data-settled={settled ? '' : undefined} style={{ width: line.w, transform: `translateX(${line.x}px)` }}><i key={drawn} data-draws={drawn ? '' : undefined} /></span>
    </nav>
  );
}

/** Changes the page's mode as a fade from one to the other, where the browser can. */
function turn(el: HTMLElement) {
  const next = el.dataset.colorMode === 'dark' ? 'light' : 'dark';
  const apply = () => {
    el.dataset.colorMode = next;
    el.style.colorScheme = next;
  };
  const doc = el.ownerDocument;
  if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  const change = doc.startViewTransition(apply);
  change.ready
    .then(() => {
      for (const a of doc.documentElement.getAnimations({ subtree: true }))
        if (a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith('::view-transition')) a.effect.updateTiming({ duration: 450, easing: 'ease-in-out' });
    })
    .catch(() => {}); // Pressed again before it began, or the page is hidden: the mode has changed all the same.
}

/** The sun by day and the moon by night. Pointing at it starts the eclipse, and pressing it goes through with it. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const dark = useDark(ref);
  const id = useId();
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`;
  return (
    <button ref={ref} type="button" onClick={() => { const el = ref.current?.closest<HTMLElement>('[data-color-mode]'); if (el) turn(el); }} aria-label={label} title={label} className={`${styles.light} inline-grid place-items-center ${className}`}>
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
        <mask id={id}>
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.shade} cx="12" cy="12" r="6" fill="#000" />
        </mask>
        <circle className={styles.disc} cx="12" cy="12" r="5" fill="currentColor" mask={`url(#${id})`} />
        <g className={styles.rays} fill="currentColor">
          {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <rect key={a} x="11.1" y="1.6" width="1.8" height="1.8" transform={`rotate(${a} 12 12)`} />)}
        </g>
      </svg>
    </button>
  );
}

export function SiteShell({ home, pages, current, colophon, children }: { /** The front page's view. */ home: string; pages: Page[]; /** The place this page is in. */ current?: string; /** The view that says how the site is made, linked from the foot. */ colophon?: string; children: ReactNode }) {
  const Link = useLink();
  const page = useRef<HTMLDivElement>(null);
  // A page come to from another starts at its top.
  useEffect(() => {
    if (page.current) (scrollParent(page.current) ?? window).scrollTo(0, 0);
  }, []);
  return (
    <div ref={page} className={styles.page}>
      <header className={`${styles.head} sticky top-0 z-30 max-sm:-top-12 border-b border-(--line) bg-background`}>
        <div className={`${wide} flex items-stretch max-sm:flex-wrap max-sm:px-0! sm:h-14 md:h-16`}>
          <Link to={home} aria-label="Patrick Morgan, home" aria-current={current === 'home' ? 'page' : undefined} className={`${styles.end} grid w-12 shrink-0 place-items-center border-x border-(--line) max-sm:h-12 max-sm:border-l-0 sm:w-14 md:w-16`}>
            <Mark framed={false} className="size-9 md:size-10" />
          </Link>
          <Places pages={pages} current={current} />
          <a href={EMAIL} className={`${styles.end} ${serif} flex items-center gap-2 border-l border-(--line) px-5 text-[0.9375rem] max-sm:ml-auto sm:text-[1rem] md:text-[1.125rem] lg:px-6`}>
            <HugeiconsIcon icon={Mail01Icon} size={16} aria-hidden="true" /> <span className={styles.label}>Email me</span>
          </a>
          <ThemeToggle className={`${styles.end} w-12 shrink-0 border-x border-(--line) max-sm:h-12 max-sm:border-r-0 sm:w-14 md:w-16`} />
        </div>
      </header>
      <main className={styles.body}>{children}</main>
      <footer className="mt-(--section) border-t border-(--line)">
        <div className={`${wide} pt-16 pb-8 md:pt-24`}>
          <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-10">
            <p className={`${statement} text-[3rem] leading-[1.05] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>Want to talk?</p>
            <Button href={EMAIL} size="large">Email me</Button>
          </div>
          <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-(--line) pt-5 text-[15px] md:mt-16">
            {ways.map(([name, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>{name} <Out /></a>
              </li>
            ))}
            {colophon && <li className="sm:ml-auto"><Link to={colophon} aria-current={current === 'colophon' ? 'page' : undefined} className={link}>Colophon</Link></li>}
          </ul>
        </div>
      </footer>
    </div>
  );
}
