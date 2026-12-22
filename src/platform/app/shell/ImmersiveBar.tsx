import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft02Icon, ArrowShrink01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { cn } from '#studio/runtime';
import { APP_NAME } from '@/platform/app/data/config';
import { Logo } from '@/platform/app/shell/Logo';
import { useFrame } from '@/platform/app/shell/frame';
import { useOpenPalette } from '@/platform/app/shell/paletteContext';
import { usePageHasSearch } from '@/platform/app/shell/pageSearch';
import type { Where } from '@/platform/app/shell/places';
import {
  NavButton,
  PlaceMenu,
  RailButton,
  RailLink,
  TooltipSide,
  railButton,
  type SectionNavControl,
} from './navControls';

/** How long the bar shows itself on a new page, how long after the pointer leaves it settles, and how long it stays
 * after a tap on a touch screen. */
const SETTLE = { arrival: 2500, leave: 350, touch: 3000 } as const;

// Whether the bar is settled to the logo, and what keeps it open.
function useSettling(
  bar: RefObject<HTMLElement | null>,
  { deep, pathname, navOpen }: { deep: boolean; pathname: string; navOpen: boolean },
) {
  // What holds it open: the pointer over it, a keyboard focus in it, or a menu it opened. Mouse clicks focus its buttons
  // too, so only a visible (keyboard) focus counts, or a click would hold it open until something else took focus.
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const held = hover || keyboard || menuOpen || navOpen;
  const [settled, setSettled] = useState(false);
  // When it last woke without being held (a new page, a tap), so it settles a while later.
  const [woke, setWoke] = useState<{ at: number; after: number }>(() => ({ at: 0, after: SETTLE.arrival }));
  const wake = (after: number) => {
    setSettled(false);
    setWoke({ at: performance.now(), after });
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page wakes it.
  useEffect(() => wake(SETTLE.arrival), [pathname]);
  useEffect(() => {
    if (!deep || held) {
      setSettled(false);
      return;
    }
    const timer = setTimeout(() => setSettled(true), woke.after);
    return () => clearTimeout(timer);
  }, [deep, held, woke]);
  // A menu it opened renders outside it (a portal), so the pointer leaving for the menu doesn't settle it.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const read = () => setMenuOpen(Boolean(el.querySelector('[data-popup-open]')));
    const observer = new MutationObserver(read);
    observer.observe(el, { subtree: true, attributes: true, attributeFilter: ['data-popup-open'] });
    return () => observer.disconnect();
  }, [bar]);
  // On a touch screen, a tap on the page settles it right away: the bar gets out of the way of what was touched.
  useEffect(() => {
    if (!deep || settled) return;
    const away = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !bar.current?.contains(e.target as Node)) setSettled(true);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [bar, deep, settled]);
  return { settled, held, wake, hold: { setHover, setKeyboard } };
}

// Its contents' own width, so it opens and settles to exactly that, rather than a cap far wider than it.
function useContentWidth(contents: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = contents.current;
    if (!el) return;
    const measure = () => setWidth(el.scrollWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [contents]);
  return width;
}

// The bar's right edge, on the document while the bar is there, for a page that keeps its own controls beside it. With
// the navigation floating beside the page, the bar is over the navigation, and the page has nothing to keep clear of.
function useBarInset(bar: RefObject<HTMLElement | null>, overNav: boolean) {
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        '--studio-bar-inset',
        overNav ? '0px' : `${Math.round(el.getBoundingClientRect().right)}px`,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--studio-bar-inset');
    };
  }, [bar, overNav]);
}

// The immersive frame's whole navigation (frame.tsx): a small bar floating at the top left, over the page.
// It keeps the phone top bar's order, so a control is where it was in either frame: the logo (Home), where you are
// (the menu of places named after this one; inside an item, as a design tool opens one file, only a step back up to
// its section's index, where it has one), the page's navigation if it has one (a panel beside the page), search, and
// last Exit immersive, in the spot where the top bar has Immersive. Each is there only where it helps: no search on a
// page that shows the search itself (Home), and Exit immersive only where switching is offered (frame.tsx). Deeper
// than a place the bar settles to the logo, so the work has the window: shortly after a page opens, and a moment after
// the pointer leaves it. It opens the instant the pointer comes back, or on a keyboard focus, and stays open while a
// menu or the navigation it opened is. On a touch screen a tap on the logo opens it, and a tap on the page, or a few
// seconds without one on the bar, settles it again. It opens and settles to its contents' measured width, so the
// motion starts the moment it's asked for. It always has its surface and a hairline edge. Over the work (deeper than a place: a
// prototype, a canvas) it stays raised, with a shadow, so it never blends into the page; on Home and an index it rests
// flat, and rises when pointed at, focused or open. Its right edge is --studio-bar-inset on
// the document while it's there, so a page that fills the window (a canvas) keeps its own top left controls beside it.
export default function ImmersiveBar({
  where,
  sectionNav,
  phone,
}: {
  where: Where;
  sectionNav: SectionNavControl | null;
  phone: boolean;
}) {
  const openPalette = useOpenPalette();
  const frame = useFrame();
  const pageSearch = usePageHasSearch();
  const { places, place, deep, up, pathname } = where;
  const bar = useRef<HTMLElement>(null);
  const contents = useRef<HTMLDivElement>(null);
  const { settled, held, wake, hold } = useSettling(bar, { deep, pathname, navOpen: Boolean(sectionNav?.open) });
  const width = useContentWidth(contents);
  useBarInset(bar, Boolean(sectionNav?.open) && !phone);
  const control = 'size-9 rounded-lg';
  return (
    <TooltipSide.Provider value='bottom'>
      {/* Its own compositing layer: iOS Safari can otherwise paint a view's frame, in the page's scroll area, over a
          fixed element. */}
      <nav
        ref={bar}
        aria-label='Main'
        data-testid='main-nav'
        data-raised={deep || held ? '' : undefined}
        onPointerEnter={e => e.pointerType === 'mouse' && hold.setHover(true)}
        onPointerLeave={e => {
          if (e.pointerType !== 'mouse') return;
          hold.setHover(false);
          wake(SETTLE.leave);
        }}
        // A touch on it keeps it open a while longer; the settled logo's own tap opens it (below), so that tap isn't
        // taken as a tap on the Home link that replaces it.
        onPointerDown={e => e.pointerType !== 'mouse' && !settled && wake(SETTLE.touch)}
        onFocus={e => hold.setKeyboard(e.target.matches(':focus-visible'))}
        onBlur={e => !e.currentTarget.contains(e.relatedTarget) && hold.setKeyboard(false)}
        className={cn(
          'fixed top-3 left-3 z-50 flex h-11 max-w-[calc(100vw-1.5rem)] [transform:translateZ(0)] items-center rounded-xl p-1 [&_a]:text-sidebar-accent-foreground [&_button]:text-sidebar-accent-foreground [&_button[aria-expanded=true]]:bg-sidebar-foreground/10 animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none',
          'surface-floating transition-shadow duration-200',
          'data-raised:shadow-md has-[[data-popup-open]]:shadow-md',
        )}
      >
        {settled ? (
          <button
            type='button'
            aria-label={`Show ${APP_NAME} navigation`}
            onClick={() => wake(SETTLE.touch)}
            className={cn(railButton, control)}
          >
            <Logo className='h-3.5 w-auto' />
          </button>
        ) : (
          <RailLink to='/' label={APP_NAME} className={cn(control, 'active:scale-95')}>
            <Logo className='h-3.5 w-auto' />
          </RailLink>
        )}
        {/* Opens quickly and eases in, settles a little quicker and eases out; its contents fade a little ahead of the
            width when settling, so nothing is seen clipped. */}
        <div
          inert={settled}
          style={{ maxWidth: settled ? 0 : width || undefined }}
          className={cn(
            'min-w-0 overflow-hidden motion-reduce:transition-none',
            settled
              ? 'opacity-0 transition-[max-width,opacity] ease-[cubic-bezier(0.4,0,0.2,1)] [transition-duration:200ms,120ms]'
              : 'opacity-100 transition-[max-width,opacity] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          )}
        >
          <div ref={contents} className='flex w-max items-center gap-0.5'>
            {up && place ? (
              <RailLink to={up as never} label={`Back to ${place.label}`} className={control}>
                <HugeiconsIcon icon={ArrowLeft02Icon} size={16} />
              </RailLink>
            ) : (
              <PlaceMenu places={places} className='h-9 rounded-lg' />
            )}
            {sectionNav && <NavButton nav={sectionNav} className={control} />}
            {!pageSearch && (
              <RailButton label={phone ? 'Search' : 'Search (⌘K)'} onClick={openPalette} className={control}>
                <HugeiconsIcon icon={Search01Icon} size={16} />
              </RailButton>
            )}
            {frame.switchable && (
              <RailButton label='Exit immersive' onClick={frame.toggle} className={control}>
                <HugeiconsIcon icon={ArrowShrink01Icon} size={16} />
              </RailButton>
            )}
          </div>
        </div>
      </nav>
    </TooltipSide.Provider>
  );
}
