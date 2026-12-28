import { useEffect, useId, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Button } from '../button';
import { trim } from '../hatch';
import { Mark, StudioMark } from '../mark';
import { Opens } from '../opens';
import { wide } from '../section';
import { scrollParent, useDark, useIsomorphicLayoutEffect } from '../theme-hooks';
import { Tooltip } from '@base-ui/react/tooltip';
import { label as tipLabel } from '../tooltip';
import { usePortal, useLink } from '../provider';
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
// places between them. On a phone the places have a row of their own, which is the part that stays as the page is scrolled. Writing to him isn't a place, so it's in a square of its own, as the light is, and so is the way into where the page was designed. One pen line marks the place you're in. It goes to the name you point at, and comes back.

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
  // Coming from nowhere, as on the front page, which isn't one of the places, it's a new line, drawn under the name you point at. The
  // old one would slide there from wherever it was last.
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
    <nav ref={nav} aria-label="Main" data-measured={here ? '' : undefined} onPointerLeave={() => setOver(null)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }} className={`${styles.places} ${serif} relative flex flex-1 items-stretch justify-between px-3 max-md:order-last max-md:h-12 max-md:basis-full max-md:border-t max-md:border-(--line) text-[0.9375rem] md:justify-end md:text-[1.125rem]`}>
      {pages.map(p => <Link key={p.id} to={p.to} aria-current={current === p.id ? 'page' : undefined} className={styles.place} {...follows}><span>{p.name}</span></Link>)}
      <span key={drawn} aria-hidden="true" className={styles.line} data-on={at ? '' : undefined} data-settled={settled ? '' : undefined} style={{ width: line.w, transform: `translateX(${line.x}px)` }}><i data-draws={drawn ? '' : undefined} /></span>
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
export function ThemeToggle({ className = '', ref: given, ...props }: { className?: string } & Omit<ComponentProps<'button'>, 'className' | 'children'>) {
  const ref = useRef<HTMLButtonElement>(null);
  // A tooltip around it needs the button too.
  const both = (el: HTMLButtonElement | null) => {
    ref.current = el;
    if (typeof given === 'function') given(el);
    else if (given) given.current = el;
  };
  const dark = useDark(ref);
  const id = useId();
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`;
  return (
    <button {...props} ref={both} type="button" onClick={e => { props.onClick?.(e); const el = ref.current?.closest<HTMLElement>('[data-color-mode]'); if (el) turn(el); }} aria-label={label} className={`${styles.light} inline-grid place-items-center ${className}`}>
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

/** What the light does when pressed, read from the page's mode as the tip opens. */
function ModeName() {
  const ref = useRef<HTMLSpanElement>(null);
  const dark = useDark(ref);
  return <span ref={ref}>{dark ? 'Light mode' : 'Dark mode'}</span>;
}

// The envelope, shut and open. One point moves: the middle of its top edge lifts to a flap, and the fold under it is left as the
// pocket. It sits a little lower open, so it's in the middle of its square both ways.
const envelope = (t: number) => `3.8,6.6 12,${(6.6 - 7 * t).toFixed(2)} 20.2,6.6 20.2,17.4 3.8,17.4`;
const ease = (t: number) => 1 - (1 - t) ** 3;

/** The envelope. Pointing at it opens it, and pressing it seals it again, since the letter has gone. It opens again the next time it's
    pointed at. The flap moves by script, since not every browser can ease a shape's outline from one to another in CSS. */
export function MailButton({ href, className = '', ...props }: { href: string; className?: string } & Omit<ComponentProps<'a'>, 'href' | 'className' | 'children'>) {
  const letter = useRef<SVGGElement>(null);
  const edge = useRef<SVGPolygonElement>(null);
  const flap = useRef({ t: 0, frame: 0, sealed: false });
  const lift = (to: 0 | 1) => {
    const f = flap.current;
    cancelAnimationFrame(f.frame);
    const draw = (t: number) => {
      f.t = t;
      edge.current?.setAttribute('points', envelope(t));
      letter.current?.setAttribute('transform', `translate(0 ${(3 * t).toFixed(2)})`);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(to);
    const from = f.t, start = performance.now(), length = 380 * Math.abs(to - from);
    const step = (now: number) => {
      const k = length ? Math.min(1, (now - start) / length) : 1;
      draw(from + (to - from) * ease(k));
      if (k < 1) f.frame = requestAnimationFrame(step);
    };
    f.frame = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(flap.current.frame), []);
  const open = () => { if (!flap.current.sealed) lift(1); };
  const leave = () => {
    flap.current.sealed = false;
    lift(0);
  };
  return (
    <a
      {...props}
      href={href}
      aria-label="Email me"
      onPointerEnter={e => { props.onPointerEnter?.(e); if (e.pointerType === 'mouse') open(); }}
      onPointerLeave={e => { props.onPointerLeave?.(e); if (e.pointerType === 'mouse') leave(); }}
      onFocus={e => { props.onFocus?.(e); if (e.currentTarget.matches(':focus-visible')) open(); }}
      onBlur={e => { props.onBlur?.(e); leave(); }}
      onClick={e => { props.onClick?.(e); flap.current.sealed = true; lift(0); }}
      className={`inline-grid place-items-center ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-7 overflow-visible" aria-hidden="true">
        <g ref={letter} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
          <polygon ref={edge} points={envelope(0)} />
          <polyline points="3.8,6.6 12,12.4 20.2,6.6" />
        </g>
      </svg>
    </a>
  );
}

/** A name for a square in the head, shown under it a moment after it's pointed at or reached with the keyboard, and at once when the
    pointer moves on to the next. A phone never shows one, so each square also says what it is to a screen reader. */
function HeadTip({ label, into, children }: { label: ReactNode; /** What the square is the button of, if it opens something. */ into?: (square: ReactElement) => ReactNode; children: ReactElement }) {
  const square = <Tooltip.Trigger render={children} />;
  return (
    <Tooltip.Root>
      {into ? into(square) : square}
      <Tooltip.Portal container={usePortal()}>
        <Tooltip.Positioner side="bottom" sideOffset={8} collisionPadding={8} className="z-50">
          <Tooltip.Popup className={tipLabel}>{label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Where a page was designed, which opens over it: its view in the studio, with the studio around it. */
export type Designed = { href: string; src: (mode: 'light' | 'dark') => string };

export function SiteShell({ home, pages, current, colophon, tool, designed, children }: { /** The front page's view. */ home: string; pages: Page[]; /** The place this page is in. */ current?: string; /** The view that says how the site is made, linked from the foot. */ colophon?: string; /** The view about what the site is designed in, linked from the foot beside it. */ tool?: string; /** Where this page was designed. */ designed?: Designed; children: ReactNode }) {
  const Link = useLink();
  const page = useRef<HTMLDivElement>(null);
  // A page come to from another starts at its top, or at the place its address names, such as a case study's row on Work.
  // The address is read from the page's base, which is its own on a site and the view's in a studio, where a view runs in a frame.
  useEffect(() => {
    const { hash } = new URL(document.baseURI);
    const named = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (named) named.scrollIntoView();
    else if (page.current) (scrollParent(page.current) ?? window).scrollTo(0, 0);
  }, []);
  return (
    <div ref={page} className={styles.page}>
      <header className={`${styles.head} sticky top-0 z-30 max-md:-top-12 border-b border-(--line) bg-background`}>
        <div className={`${wide} flex items-stretch max-md:flex-wrap max-md:px-0! md:h-16`}>
          <Tooltip.Provider delay={450} closeDelay={0}>
            <HeadTip label="Home">
              <Link to={home} aria-label="Patrick Morgan, home" aria-current={current === 'home' ? 'page' : undefined} className={`${styles.end} grid w-12 shrink-0 place-items-center border-x border-(--line) max-md:h-12 max-md:border-l-0 md:w-16`}>
                <Mark framed={false} className="size-9 md:size-10" />
              </Link>
            </HeadTip>
            <Places pages={pages} current={current} />
            <HeadTip label={<>Email me <span className={styles.address}>{EMAIL.replace('mailto:', '')}</span></>}>
              <MailButton href={EMAIL} className={`${styles.end} w-12 shrink-0 border-l border-(--line) max-md:ml-auto max-md:h-12 md:w-16`} />
            </HeadTip>
            {designed && (
              <HeadTip label="See this page in Design Studio" into={square => <Opens name="Made in my studio" {...designed} trigger={square} />}>
                <button type="button" aria-label="See this page in Design Studio" className={`${styles.end} grid w-12 shrink-0 cursor-pointer place-items-center border-l border-(--line) max-md:h-12 md:w-16`}>
                  {/* Drawn to weigh what the letter and the light do, and nudged so that its weight, not its edges, is in the middle. */}
                  <StudioMark label="" className="size-9 -translate-x-[0.75px] translate-y-[0.5px]" />
                </button>
              </HeadTip>
            )}
            <HeadTip label={<ModeName />}>
              <ThemeToggle className={`${styles.end} w-12 shrink-0 border-x border-(--line) max-md:h-12 max-md:border-r-0 md:w-16`} />
            </HeadTip>
          </Tooltip.Provider>
        </div>
      </header>
      <main className={styles.body}>{children}</main>
      <footer className="mt-(--section) border-t border-(--line)">
        <div className={`${wide} pt-16 pb-8 md:pt-24`}>
          {/* Cut to its capitals, so the button beside it is centered on the letters. */}
          <div className="flex flex-wrap items-center justify-between gap-x-14 gap-y-10">
            <p className={`${statement} ${trim} text-[clamp(2.5rem,11.25vw,3rem)] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>Want to talk?</p>
            <Button href={EMAIL} size="large">Email me</Button>
          </div>
          {/* As far under the question as the footer's line is over it. On a phone they stand in columns, each with room for a thumb,
              which is part of that space. */}
          <ul className="mt-16 flex flex-wrap gap-x-7 gap-y-3 text-[15px] max-sm:mt-12 max-sm:grid max-sm:grid-cols-3 max-sm:gap-0 md:mt-24">
            {ways.map(([name, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1 max-sm:min-h-11`}>{name} <Out /></a>
              </li>
            ))}
            {tool && <li className="max-sm:col-span-2 sm:ml-auto"><Link to={tool} className={`${link} max-sm:inline-flex max-sm:min-h-11 max-sm:items-center`}>Built with Design Studio</Link></li>}
            {colophon && <li className={tool ? undefined : 'sm:ml-auto'}><Link to={colophon} aria-current={current === 'colophon' ? 'page' : undefined} className={`${link} max-sm:inline-flex max-sm:min-h-11 max-sm:items-center`}>Colophon</Link></li>}
          </ul>
        </div>
      </footer>
    </div>
  );
}
