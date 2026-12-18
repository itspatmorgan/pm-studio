import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  FullScreenIcon,
  Home01Icon,
  Menu01Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  Search01Icon,
  Settings01Icon,
  SidebarLeftIcon,
} from '@hugeicons/core-free-icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/platform/systems/studio/components/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/platform/systems/studio/components/dropdown-menu';
import { cn } from '#studio/runtime';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useRouterState, type LinkProps } from '@tanstack/react-router';
import { useOpenPalette } from '@/platform/app/shell/paletteContext';
import { Logo } from '@/platform/app/shell/Logo';
import { inSection, installedModules, sectionPath } from '@/platform/app/extensions';
import { APP_NAME } from '@/platform/app/data/config';
import { type OpenItem, useFrame } from '@/platform/app/shell/frame';

const railShape =
  'flex size-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring';
const railButton = cn(
  railShape,
  'text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/5 hover:text-sidebar-accent-foreground',
);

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

// One place the main navigation goes to: Home, a module's section, or Studio settings.
type Place = { key: string; to: string; label: string; icon: typeof Home01Icon; active: boolean };

// On a phone, the places live in one menu named after the current one, so the top bar stays the same four
// controls however many modules are on.
function PlaceMenu({
  places,
  extra,
  className,
}: {
  places: Place[];
  extra?: { label: string; icon: typeof Home01Icon; onSelect: () => void };
  className?: string;
}) {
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
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} className='shrink-0 text-sidebar-foreground' />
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
        {extra && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={extra.onSelect} className='py-2'>
              <HugeiconsIcon icon={extra.icon} size={16} />
              {extra.label}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// The immersive frame's whole navigation (frame.tsx): a small bar floating at the top left, over the page.
// On Home or a section's index it holds the logo (Home), the menu of places named after this one, search, the
// section's navigation if it has one, and Show studio. Inside an item, as a design tool opens one file, the item is
// all there is: a step back up to its section and the item's name, which opens its navigation as a panel over the
// page. There the bar settles to the logo after a few seconds, so the work has the window, and comes back when
// pointed at, focused or tapped.
const SETTLE_AFTER = 4000;

function ImmersiveBar({
  places,
  pathname,
  sectionNav,
  openItem,
  phone,
}: {
  places: Place[];
  pathname: string;
  sectionNav: { open: boolean; toggle: () => void } | null;
  openItem: OpenItem | null;
  phone: boolean;
}) {
  const openPalette = useOpenPalette();
  const frame = useFrame();
  const place = places.find(p => p.active);
  // Deeper than a place: an item, or a page in one.
  const inside = place && place.key !== 'home' && pathname.replace(/\/$/, '') !== place.to.replace(/\/$/, '');
  const navOpen = Boolean(sectionNav?.open);
  const [held, setHeld] = useState(false);
  const [settled, setSettled] = useState(false);
  const [woken, setWoken] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: settles again after a new page, or after a tap woke it.
  useEffect(() => {
    setSettled(false);
    if (held || !inside || navOpen) return;
    const timer = setTimeout(() => setSettled(true), SETTLE_AFTER);
    return () => clearTimeout(timer);
  }, [held, inside, navOpen, pathname, woken]);
  const control = 'size-9 rounded-full';
  return (
    <TooltipSide.Provider value='bottom'>
      {/* Its own compositing layer: iOS Safari can otherwise paint a view's frame, in the page's scroll area, over a
          fixed element. */}
      <nav
        aria-label='Main'
        data-testid='main-nav'
        onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={e => e.pointerType === 'mouse' && setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
        className='fixed top-3 left-3 z-50 flex h-11 max-w-[calc(100vw-1.5rem)] [transform:translateZ(0)] items-center rounded-full bg-background/85 p-1 text-foreground shadow-md ring-1 ring-foreground/10 backdrop-blur-xs animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none'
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
          {inside ? (
            <>
              <RailLink to={place.to as never} label={`Back to ${place.label}`} className={control}>
                <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
              </RailLink>
              {openItem && sectionNav ? (
                <button
                  type='button'
                  onClick={sectionNav.toggle}
                  aria-expanded={sectionNav.open}
                  aria-label={`${openItem.label}, ${sectionNav.open ? 'hide' : 'show'} its navigation`}
                  className={cn(
                    railShape,
                    'h-9 w-auto min-w-0 gap-1.5 rounded-full px-3 text-sm font-medium text-sidebar-accent-foreground hover:bg-sidebar-foreground/5 aria-expanded:bg-sidebar-foreground/10',
                  )}
                >
                  <span className='truncate'>{openItem.label}</span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={14}
                    className={cn(
                      'shrink-0 text-sidebar-foreground transition-transform motion-reduce:transition-none',
                      sectionNav.open && 'rotate-180',
                    )}
                  />
                </button>
              ) : openItem ? (
                <span className='truncate px-2 text-sm font-medium'>{openItem.label}</span>
              ) : sectionNav ? (
                <RailButton
                  label={`${sectionNav.open ? 'Hide' : 'Show'} navigation`}
                  onClick={sectionNav.toggle}
                  expanded={sectionNav.open}
                  className={control}
                >
                  <HugeiconsIcon icon={sectionNav.open ? Cancel01Icon : Menu01Icon} size={16} />
                </RailButton>
              ) : null}
            </>
          ) : (
            <>
              <PlaceMenu places={places} className='h-9 rounded-full' />
              {sectionNav && (
                <RailButton
                  label={`${sectionNav.open ? 'Hide' : 'Show'} navigation`}
                  onClick={sectionNav.toggle}
                  expanded={sectionNav.open}
                  className={control}
                >
                  <HugeiconsIcon icon={sectionNav.open ? Cancel01Icon : Menu01Icon} size={16} />
                </RailButton>
              )}
            </>
          )}
          <RailButton label={phone ? 'Search' : 'Search (⌘K)'} onClick={openPalette} className={control}>
            <HugeiconsIcon icon={Search01Icon} size={16} />
          </RailButton>
          <RailButton label='Show studio' onClick={frame.toggle} className={control}>
            <HugeiconsIcon icon={SidebarLeftIcon} size={16} />
          </RailButton>
        </div>
      </nav>
    </TooltipSide.Provider>
  );
}

// Main navigation: a narrow icon rail, visible on every page. On a phone it is a top bar: the logo, a menu of
// the places named after the current one, then search and the menu button that opens the navigation sheet
// below it, where a thumb reaches.
// Top: the logo (the front page), search, then the places: Home, Prototypes, Visuals, Systems, and
// Documentation. Bottom: Immersive and navigation visibility. Light and dark follow the device, or a choice in search (Appearance). Module entries come from
// <module folder>/app.tsx, so the rail has exactly the ones installed and on. sectionNav is set only
// while a page has a section navigation (shell/nav/), to show or hide it.
// A downloaded prototype (frame.tsx) has no rest of the studio to show: no rail, and on a phone only the menu button,
// since that is the only way to reach the navigation sheet. The immersive frame has the immersive bar above instead.
type MainNavProps = {
  sectionNav: { open: boolean; toggle: () => void } | null;
  phone: boolean;
  openItem: OpenItem | null;
};

export default function MainNav({ sectionNav, phone, openItem }: MainNavProps) {
  const openPalette = useOpenPalette();
  const pathname = useRouterState({ select: s => s.location.pathname });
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
  const places: Place[] = [
    { key: 'home', to: '/', label: 'Home', icon: Home01Icon, active: pathname === '/' },
    ...(['top', 'bottom'] as const).flatMap(rail =>
      installedModules()
        .filter(({ app }) => app.rail === rail)
        .map(({ spec, app }) => ({
          key: spec.id,
          to: sectionPath(spec),
          label: app.navLabel ?? spec.label,
          icon: app.icon,
          active: inSection(spec, pathname),
        })),
    ),
    ...(import.meta.env.DEV
      ? [
          {
            key: 'settings',
            to: '/settings',
            label: 'Studio settings',
            icon: Settings01Icon,
            active: pathname === '/settings',
          },
        ]
      : []),
  ];
  const settingsLink = import.meta.env.DEV && (
    <RailLink to={'/settings' as never} label='Studio settings' active={pathname === '/settings'}>
      <HugeiconsIcon icon={Settings01Icon} size={16} />
    </RailLink>
  );
  // Gives the page the whole window (frame.tsx), for the rest of the visit. The immersive bar's Show studio comes back.
  const frame = useFrame();
  if (frame.frame === 'immersive')
    return (
      <ImmersiveBar places={places} pathname={pathname} sectionNav={sectionNav} openItem={openItem} phone={phone} />
    );
  const immersiveButton = (
    <RailButton label='Immersive' onClick={frame.toggle}>
      <HugeiconsIcon icon={FullScreenIcon} size={16} />
    </RailButton>
  );
  const menuButton = sectionNav && (
    <RailButton
      label={`${sectionNav.open ? 'Hide' : 'Show'} navigation`}
      onClick={sectionNav.toggle}
      expanded={sectionNav.open}
    >
      <HugeiconsIcon icon={sectionNav.open ? Cancel01Icon : Menu01Icon} size={18} />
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
          className='flex h-12 shrink-0 items-center gap-1 border-b border-sidebar-border bg-sidebar px-2 [&>a]:size-10 [&>button]:size-10'
        >
          <RailLink to='/' label={APP_NAME} className='active:scale-95'>
            <Logo className='h-3.5 w-auto' />
          </RailLink>
          <div className='flex min-w-0 flex-1 items-center'>
            <PlaceMenu places={places} extra={{ label: 'Immersive', icon: FullScreenIcon, onSelect: frame.toggle }} />
          </div>
          <RailButton label='Search' onClick={openPalette}>
            <HugeiconsIcon icon={Search01Icon} size={16} />
          </RailButton>
          {menuButton}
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
          <HugeiconsIcon icon={sectionNav.open ? PanelLeftCloseIcon : PanelLeftOpenIcon} size={16} />
        </RailButton>
      )}
      {moduleLinks('bottom')}
      {settingsLink}
    </nav>
  );
}
