import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowLeft02Icon,
  ArrowShrink01Icon,
  Home01Icon,
  SidebarLeftIcon,
  Search01Icon,
  Settings01Icon,
} from '@hugeicons/core-free-icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/platform/systems/studio/components/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/platform/systems/studio/components/dropdown-menu';
import { cn } from '#studio/runtime';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, type LinkProps } from '@tanstack/react-router';
import { useOpenPalette } from '@/platform/app/shell/paletteContext';
import { Logo } from '@/platform/app/shell/Logo';
import { inSection, installedModules, sectionPath } from '@/platform/app/extensions';
import { usePageHasSearch } from '@/platform/app/shell/pageSearch';
import type { Place, Where } from '@/platform/app/shell/places';
import { APP_NAME } from '@/platform/app/data/config';
import { useFrame } from '@/platform/app/shell/frame';

const railShape =
  'flex size-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring';
const railButton = cn(
  railShape,
  'text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/5 hover:text-sidebar-accent-foreground',
);

// The page's navigation (a section's list, an item's files) has one button everywhere: the standard sidebar icon,
// on the rail, the immersive bar and a phone's top bar alike. Never a hamburger, which reads as the site's menu.
// Where it opens over the page, its button looks pressed while it's open, rather than turning into another icon;
// the rail's stays plain, so it isn't read as a second current place.
const NAV_ICON = SidebarLeftIcon;

// Where the rail's tooltips open: beside a rail, below a phone's top bar.
const TooltipSide = createContext<'right' | 'bottom'>('right');

// One square button on the rail: a link with a tooltip to its right.
type RailLinkProps = { to: LinkProps['to']; label: string; active?: boolean; children: ReactNode; className?: string };

function RailLink({ to, label, active, children, className }: RailLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            to={to}
            aria-label={label}
            activeOptions={{ exact: true }}
            aria-current={active ? 'page' : undefined}
            className={cn(
              railShape,
              active
                ? 'bg-sidebar-foreground/10 text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-foreground/5 hover:text-sidebar-accent-foreground',
              className,
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side={useContext(TooltipSide)}>{label}</TooltipContent>
    </Tooltip>
  );
}

// One square button on the rail that runs an action, like opening search.
function RailButton({
  label,
  onClick,
  expanded,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  expanded?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type='button'
            onClick={onClick}
            aria-label={label}
            aria-expanded={expanded}
            className={cn(railButton, className)}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side={useContext(TooltipSide)}>{label}</TooltipContent>
    </Tooltip>
  );
}

// On a phone, the places live in one menu named after the current one, so the top bar stays the same four
// controls however many modules are on.
function PlaceMenu({ places, className }: { places: Place[]; className?: string }) {
  const navigate = useNavigate();
  const current = places.find(p => p.active);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={current ? `${current.label}, go to another place` : 'Go to a place'}
        className={cn(
          railShape,
          'h-10 w-auto min-w-0 gap-1.5 px-2.5 text-sm font-medium text-sidebar-accent-foreground hover:bg-sidebar-foreground/5 data-popup-open:bg-sidebar-foreground/10',
          className,
        )}
      >
        {current && <HugeiconsIcon icon={current.icon} size={16} className='shrink-0' />}
        <span className='truncate'>{current?.label ?? 'Places'}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} className='shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-auto min-w-48'>
        {places.map(p => (
          <DropdownMenuItem
            key={p.key}
            onClick={() => navigate({ to: p.to as never })}
            className={cn('py-2', p.active && 'bg-accent/60 font-medium')}
          >
            <HugeiconsIcon icon={p.icon} size={16} />
            {p.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// The immersive frame's whole navigation (frame.tsx): a small bar floating at the top left, over the page.
// It keeps the phone top bar's order, so a control is where it was in either frame: the logo (Home), where you are
// (the menu of places named after this one; inside an item, as a design tool opens one file, only a step back up to
// its section's index, where it has one), the page's navigation if it has one (a panel over the page), search, and
// last Exit immersive, in the spot where the top bar has Immersive. Each is there only where it helps: no search on a
// page that shows the search itself (Home), and Exit immersive only where switching is offered (frame.tsx). Deeper
// than a place, the bar settles to the logo after a few seconds, so the work has the window, and comes back when
// pointed at, focused or tapped. It always has its surface and a hairline edge. Over the work (deeper than a place: a
// prototype, a canvas) it stays raised, with a shadow, so it never blends into the page; on Home and an index it rests
// flat, and rises when pointed at, focused or open. Its right edge is --studio-bar-inset on
// the document, which also carries data-studio-bar while it's there, so a page that fills the window (a canvas) keeps
// its own top left controls beside it, drawn to match.
const SETTLE_AFTER = 4000;

function ImmersiveBar({
  where,
  sectionNav,
  phone,
}: {
  where: Where;
  sectionNav: { open: boolean; toggle: () => void } | null;
  phone: boolean;
}) {
  const openPalette = useOpenPalette();
  const frame = useFrame();
  const pageSearch = usePageHasSearch();
  const { places, place, deep, up, pathname } = where;
  const navOpen = Boolean(sectionNav?.open);
  const [held, setHeld] = useState(false);
  const [settled, setSettled] = useState(false);
  const [woken, setWoken] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: settles again after a new page, or after a tap woke it.
  useEffect(() => {
    setSettled(false);
    if (held || !deep || navOpen) return;
    const timer = setTimeout(() => setSettled(true), SETTLE_AFTER);
    return () => clearTimeout(timer);
  }, [held, deep, navOpen, pathname, woken]);
  const bar = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty('--studio-bar-inset', `${Math.round(el.getBoundingClientRect().right)}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    root.dataset.studioBar = '';
    return () => {
      observer.disconnect();
      root.style.removeProperty('--studio-bar-inset');
      delete root.dataset.studioBar;
    };
  }, []);
  const control = 'size-9 rounded-full';
  const navButton = sectionNav && (
    <RailButton
      label={`${sectionNav.open ? 'Hide' : 'Show'} navigation`}
      onClick={sectionNav.toggle}
      expanded={sectionNav.open}
      className={control}
    >
      <HugeiconsIcon icon={NAV_ICON} size={16} />
    </RailButton>
  );
  return (
    <TooltipSide.Provider value='bottom'>
      {/* Its own compositing layer: iOS Safari can otherwise paint a view's frame, in the page's scroll area, over a
          fixed element. */}
      <nav
        ref={bar}
        aria-label='Main'
        data-testid='main-nav'
        data-raised={deep || held || navOpen ? '' : undefined}
        onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={e => e.pointerType === 'mouse' && setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
        className={cn(
          'fixed top-3 left-3 z-50 flex h-11 max-w-[calc(100vw-1.5rem)] [transform:translateZ(0)] items-center rounded-full p-1 text-foreground [&_a]:text-sidebar-accent-foreground [&_button]:text-sidebar-accent-foreground [&_button[aria-expanded=true]]:bg-sidebar-foreground/10 animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none',
          'bg-background/90 ring-1 ring-foreground/10 backdrop-blur-xs transition-shadow duration-200',
          'data-raised:shadow-md has-[[data-popup-open]]:shadow-md',
        )}
      >
        {settled ? (
          <button
            type='button'
            aria-label={`Show ${APP_NAME} navigation`}
            onClick={() => setWoken(n => n + 1)}
            className={cn(railButton, control)}
          >
            <Logo className='h-3.5 w-auto' />
          </button>
        ) : (
          <RailLink to='/' label={APP_NAME} className={cn(control, 'active:scale-95')}>
            <Logo className='h-3.5 w-auto' />
          </RailLink>
        )}
        <div
          inert={settled}
          className={cn(
            'flex min-w-0 items-center gap-0.5 overflow-hidden transition-[max-width,opacity] duration-300 ease-out motion-reduce:transition-none',
            settled ? 'max-w-0 opacity-0' : 'max-w-[40rem] opacity-100',
          )}
        >
          {up && place ? (
            <RailLink to={up as never} label={`Back to ${place.label}`} className={control}>
              <HugeiconsIcon icon={ArrowLeft02Icon} size={16} />
            </RailLink>
          ) : (
            <PlaceMenu places={places} className='h-9 rounded-full' />
          )}
          {navButton}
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
      </nav>
    </TooltipSide.Provider>
  );
}

// Main navigation: a narrow icon rail, visible on every page. On a phone it is a top bar: the logo, a menu of
// the places named after the current one, the button that opens the page's navigation as a sheet below it, search,
// and last Immersive, in the spot where the immersive bar has Exit immersive.
// Top: the logo (the front page), search, then the places: Home, Prototypes, Visuals, Systems, and
// Documentation. Bottom: Immersive and navigation visibility. Light and dark follow the device, or a choice in search (Appearance). Module entries come from
// <module folder>/app.tsx, so the rail has exactly the ones installed and on. sectionNav is set only
// while a page has a section navigation (shell/nav/), to show or hide it.
// A downloaded prototype (frame.tsx) has no rest of the studio to show: no rail, and on a phone only the menu button,
// since that is the only way to reach the navigation sheet. The immersive frame has the immersive bar above instead.
type MainNavProps = {
  sectionNav: { open: boolean; toggle: () => void } | null;
  phone: boolean;
  where: Where;
};

export default function MainNav({ sectionNav, phone, where }: MainNavProps) {
  const openPalette = useOpenPalette();
  const pageSearch = usePageHasSearch();
  const { pathname, places } = where;
  const moduleLinks = (place: 'top' | 'bottom') =>
    installedModules()
      .filter(({ app }) => app.rail === place)
      .map(({ spec, app }) => (
        <RailLink
          key={spec.id}
          to={sectionPath(spec) as never}
          label={app.navLabel ?? spec.label}
          active={inSection(spec, pathname)}
        >
          <HugeiconsIcon icon={app.icon} size={16} />
        </RailLink>
      ));
  // Home is the first place, ahead of the modules' sections, though it belongs to the platform.
  const homeLink = (
    <RailLink to='/' label='Home' active={pathname === '/'}>
      <HugeiconsIcon icon={Home01Icon} size={16} />
    </RailLink>
  );
  const settingsLink = import.meta.env.DEV && (
    <RailLink to={'/settings' as never} label='Studio settings' active={pathname === '/settings'}>
      <HugeiconsIcon icon={Settings01Icon} size={16} />
    </RailLink>
  );
  // Gives an item the whole window (frame.tsx), for the rest of the visit, where switching is offered. The immersive
  // bar's Exit immersive comes back.
  const frame = useFrame();
  if (frame.frame === 'immersive') return <ImmersiveBar where={where} sectionNav={sectionNav} phone={phone} />;
  const immersiveButton = frame.switchable && (
    <RailButton label='Immersive' onClick={frame.toggle}>
      <HugeiconsIcon icon={ArrowExpand01Icon} size={16} />
    </RailButton>
  );
  const menuButton = sectionNav && (
    <RailButton
      label={`${sectionNav.open ? 'Hide' : 'Show'} navigation`}
      onClick={sectionNav.toggle}
      expanded={sectionNav.open}
    >
      <HugeiconsIcon icon={NAV_ICON} size={16} />
    </RailButton>
  );
  if (frame.frame === 'downloaded')
    return phone && menuButton ? (
      <TooltipSide.Provider value='bottom'>
        <nav
          aria-label='Main'
          data-testid='main-nav'
          className='flex h-12 shrink-0 items-center justify-end border-b border-sidebar-border bg-sidebar px-2 [&_button]:size-10'
        >
          {menuButton}
        </nav>
      </TooltipSide.Provider>
    ) : null;
  if (phone)
    return (
      <TooltipSide.Provider value='bottom'>
        <nav
          aria-label='Main'
          data-testid='main-nav'
          className='flex h-12 shrink-0 items-center gap-1 border-b border-sidebar-border bg-sidebar px-2 [&>a]:size-10 [&>button]:size-10 [&_a]:text-sidebar-accent-foreground [&_button]:text-sidebar-accent-foreground [&_button[aria-expanded=true]]:bg-sidebar-foreground/10'
        >
          <RailLink to='/' label={APP_NAME} className='active:scale-95'>
            <Logo className='h-3.5 w-auto' />
          </RailLink>
          <div className='flex min-w-0 flex-1 items-center'>
            <PlaceMenu places={places} />
          </div>
          {menuButton}
          {!pageSearch && (
            <RailButton label='Search' onClick={openPalette}>
              <HugeiconsIcon icon={Search01Icon} size={16} />
            </RailButton>
          )}
          {immersiveButton}
        </nav>
      </TooltipSide.Provider>
    );
  return (
    <nav
      aria-label='Main'
      data-testid='main-nav'
      className='flex w-12 shrink-0 flex-col items-center gap-1 border-r border-sidebar-border bg-sidebar py-3'
    >
      <RailLink to='/' label={APP_NAME} className='active:scale-95'>
        <Logo className='h-3.5 w-auto' />
      </RailLink>
      <RailButton label='Search (⌘K)' onClick={openPalette}>
        <HugeiconsIcon icon={Search01Icon} size={16} />
      </RailButton>
      <div className='h-2' />
      {/* With many modules the top group scrolls, so none is ever out of reach. */}
      <div className='flex min-h-0 flex-col items-center gap-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
        {homeLink}
        {moduleLinks('top')}
      </div>

      <div className='mt-auto' />
      {immersiveButton}
      {sectionNav && (
        <RailButton
          label={`${sectionNav.open ? 'Hide' : 'Show'} navigation (⌘;)`}
          onClick={sectionNav.toggle}
          expanded={sectionNav.open}
        >
          <HugeiconsIcon icon={NAV_ICON} size={16} />
        </RailButton>
      )}
      {moduleLinks('bottom')}
      {settingsLink}
    </nav>
  );
}
