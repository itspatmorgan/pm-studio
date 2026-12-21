import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from '@module/prototypes';
import { social } from '@/systems/website/components/site-shell';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { BrandMark } from '../brand-mark';
import { measure, serif } from '../book';
import { ThemeToggle } from '../chrome';
import { scrollParent } from '../work';
import { link, Out } from '../grid';
import { brandInks, Inks } from '../inks';
import { films } from '../stage/films';
import { rest, type Ctl, type Knobs } from '../stage/knobs';
import { Player } from '../stage/player';
import wow from '../wow.module.css';
import styles from './site.module.css';

// What every page of the site has around it: the running head, the foot, and a stage that the three things he's made open on, over
// whatever page they were opened from.

/** The width everything on the site is set to. */
export const wide = measure;
export type PageId = 'home' | 'work' | 'design-studio' | 'writing' | 'about' | 'principles' | 'brand';
type Open = { id: string; at?: number; to?: Partial<Knobs>; from: { x: number; y: number; w: number; h: number } | null; take: number };
const stages = films.filter(f => f.chapters);
const Stage = createContext<(id: string, from?: HTMLElement | null, at?: number, to?: Partial<Knobs>) => void>(() => {});
export const useStage = () => useContext(Stage);

/** What a page's figures are set to, and a way on from it to the other pages. */
export function useCtl(begin?: Partial<Knobs>): Ctl {
  const still = useReduced();
  const phone = usePhone();
  const open = useStage();
  const go = useNavigate();
  const [now, setNow] = useState<Knobs>({ ...rest, ...begin });
  return {
    now,
    set: k => setNow(n => ({ ...n, ...k })),
    hold: () => {},
    visit: (id, at, to) => {
      if (stages.some(f => f.id === id)) return open(id, null, at, to);
      if (id === 'writing') go('site/writing');
      if (id === 'principles') go('site/principles');
      if (id === 'portrait') go('site/about');
    },
    playing: !still,
    pose: 'front',
    still,
    phone,
  };
}

const item = 'flex h-full items-center whitespace-nowrap border-b-2 border-transparent pt-0.5 transition-colors hover:border-(--pen) aria-[current=page]:border-(--pen)';
const here = (on: boolean) => (on ? ('page' as const) : undefined);

function Head({ current }: { current: PageId }) {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground/20 bg-background text-[14px]">
      <div className={`${wide} flex h-14 items-stretch justify-between md:h-16`}>
        <Link to="site/home" aria-label="Patrick Morgan, home" aria-current={here(current === 'home')} className="flex items-center gap-3 font-medium whitespace-nowrap">
          <BrandMark className="size-9" />
          <span className="max-sm:hidden">Patrick Morgan</span>
        </Link>
        <nav aria-label="Main" className="flex items-stretch gap-4 sm:gap-6 lg:gap-8">
          <Link to="site/work" aria-current={here(current === 'work')} className={item}>Work</Link>
          <a href="https://itspatmorgan.com/design-studio" className={`${item} max-md:hidden`}>Design Studio</a>
          <Link to="site/writing" aria-current={here(current === 'writing' || current === 'principles')} className={item}>Writing</Link>
          <Link to="site/about" aria-current={here(current === 'about')} className={item}>About</Link>
          <a href="mailto:pm@itspatmorgan.com" className={`${item} max-sm:hidden`}>Email</a>
          <ThemeToggle className="-mr-2.5 size-9 self-center" />
        </nav>
      </div>
    </header>
  );
}

const ways = [['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const;

function Foot() {
  return (
    <footer className="mt-(--brand-section) border-t border-foreground/20">
      <div className={`${wide} pt-16 pb-8 md:pt-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-10">
          <p className={`${serif} text-[3rem] leading-[1.05] font-[380] tracking-[-0.02em] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>Want to talk?</p>
          <a href="mailto:pm@itspatmorgan.com" className={`${styles.button} inline-flex h-14 items-center px-8 text-[17px] transition-opacity hover:opacity-85`}>Email me</a>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-foreground/20 pt-5 text-[15px] md:mt-16">
          {ways.map(([name, href]) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>{name} <Out /></a>
            </li>
          ))}
          <li className="text-pretty text-muted-foreground lg:ml-auto">Set in Newsreader and Geist. Made with <a href="https://itspatmorgan.com/design-studio" className={link}>Design Studio</a> in Los Angeles.</li>
        </ul>
      </div>
    </footer>
  );
}

export function Site({ current, children }: { current: PageId; children: ReactNode }) {
  const phone = usePhone();
  const [open, setOpen] = useState<Open | null>(null);
  const page = useRef<HTMLDivElement>(null);
  // A page come to from another starts at its top.
  useEffect(() => {
    if (page.current) (scrollParent(page.current) ?? window).scrollTo(0, 0);
  }, []);
  const back = useRef<HTMLElement | null>(null);
  const show = useCallback((id: string, from?: HTMLElement | null, at?: number, to?: Partial<Knobs>) => {
    const box = from?.getBoundingClientRect();
    back.current = from ?? (document.activeElement as HTMLElement | null);
    setOpen({ id, at, to, from: box ? { x: box.x, y: box.y, w: box.width, h: box.height } : null, take: 0 });
  }, []);
  const turn = useCallback((id: string, at?: number, to?: Partial<Knobs>) => setOpen(o => ({ id, at, to, from: null, take: (o?.take ?? 0) + 1 })), []);
  const close = useCallback(() => {
    setOpen(null);
  }, []);
  const home = useCallback(() => {
    const box = open?.from && back.current?.getBoundingClientRect();
    return box ? { x: box.x, y: box.y, w: box.width, h: box.height } : null;
  }, [open]);
  const opened = !!open;
  useEffect(() => {
    if (!opened) return;
    const scroller = page.current && scrollParent(page.current);
    const root = scroller instanceof HTMLElement ? scroller : document.documentElement;
    const before = [root.style.overflow, root.style.paddingRight];
    // The page shows around it, so it holds still: what its scrollbar took up stays taken up.
    const bar = scroller instanceof HTMLElement ? root.offsetWidth - root.clientWidth : window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (bar) root.style.paddingRight = `${bar}px`;
    return () => {
      [root.style.overflow, root.style.paddingRight] = before;
      // Once the page can be used again, which is after this.
      requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
    };
  }, [opened]);
  const showing = stages.find(f => f.id === open?.id);
  const next = useMemo(() => stages[(stages.findIndex(f => f.id === open?.id) + 1) % stages.length], [open]);
  return (
    <Inks value={brandInks}>
      <Stage value={show}>
        <div ref={page} className={`${wow.paper} ${styles.site}`}>
          <div inert={!!showing}>
            <Head current={current} />
            <main className={styles.body}>{children}</main>
            <Foot />
          </div>
          {open && showing?.chapters && (
            <div className={`fixed inset-0 z-40 ${phone ? '' : `${styles.scrim} grid place-items-center`}`} onClick={e => e.target === e.currentTarget && close()}>
              <Player
                key={`${open.id}-${open.take}`}
                back="Back"
                box={!phone}
                film={showing}
                chapters={showing.chapters}
                next={next}
                from={open.from}
                home={home}
                phone={phone}
                at={open.at}
                to={open.to}
                onLeave={() => {}}
                onClose={close}
                onNext={() => turn(next.id)}
                onVisit={(id, at, to) => (stages.some(f => f.id === id) ? turn(id, at, to) : close())}
              />
            </div>
          )}
        </div>
      </Stage>
    </Inks>
  );
}
