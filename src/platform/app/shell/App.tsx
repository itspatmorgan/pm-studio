import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeadContent, Outlet } from '@tanstack/react-router';
import MainNav from '@/platform/app/shell/MainNav';
import { cn } from '#studio/runtime';
import { TooltipProvider } from '@/platform/systems/studio/components/tooltip';
import { Toaster } from '@/platform/systems/studio/components/toast';
import { CommandPaletteProvider } from '@/platform/app/shell/CommandPalette';
import {
  ColorModeContext,
  SectionNavContext,
  SectionNavPresenceContext,
  useColorMode,
  usePhone,
  useSectionNav,
} from '@/platform/app/shell/appPrefs';

import NavigationProgress from './NavigationProgress';
import { FrameContext, useFrameState } from './frame';
import { useWhere } from './places';

// The root route's layout: the rail (a top bar on a phone) or the immersive bar, the current page, and the ⌘K palette.
export default function App() {
  const { preference, setPreference } = useColorMode();
  const colorModeState = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);
  // What of the studio is around the page (frame.tsx): the rail, the immersive bar, or a downloaded prototype's menu.
  const where = useWhere();
  const frame = useFrameState(where.deep);
  const phone = usePhone();
  // The section navigation opens over the page on a phone and in the immersive frame, where on a wider screen it can
  // also be kept open beside the page.
  const immersive = frame.frame === 'immersive';
  const sectionNav = useSectionNav(phone || immersive || frame.frame === 'alone', immersive && !phone);
  // How many section navigations are on the page (each SectionNav registers itself), so the rail
  // offers its hide/show toggle exactly when there is one.
  const [navs, setNavs] = useState(0);
  const registerNav = useCallback((present: boolean) => setNavs(n => n + (present ? 1 : -1)), []);
  // Going somewhere closes the phone navigation sheet.
  const { pathname } = where;
  const { close } = sectionNav;
  useEffect(close, [pathname, close]);
  const { open, overlay, keepable, kept, toggleKept } = sectionNav;
  const navState = useMemo(
    () => ({ open, close, overlay, keepable, kept, toggleKept }),
    [open, close, overlay, keepable, kept, toggleKept],
  );

  return (
    <TooltipProvider>
      <HeadContent />
      <ColorModeContext.Provider value={colorModeState}>
        <SectionNavContext.Provider value={navState}>
          <SectionNavPresenceContext.Provider value={registerNav}>
            <FrameContext.Provider value={frame}>
              <CommandPaletteProvider>
                <div className={phone ? 'flex h-dvh flex-col overflow-hidden' : 'flex h-dvh overflow-hidden'}>
                  {frame.frame !== 'alone' && (
                    <MainNav sectionNav={navs > 0 ? sectionNav : null} phone={phone} where={where} />
                  )}
                  {/* Immersive, the bar floats over the page's top left, so a page starts below it, by
                      --studio-bar-room. A page that fills the window itself (data-full-bleed: a view's own page, a
                      canvas, a system's pages) gets all of it, and keeps its top clear of the bar by that room, or
                      its top left by --studio-bar-inset (MainNav.tsx). Beside a navigation that's kept open
                      (data-nav-kept, SectionNav.tsx) the bar floats over the navigation instead, so the page needs
                      neither. */}
                  <div
                    className={cn(
                      'flex min-h-0 min-w-0 flex-1 flex-col overflow-auto overscroll-contain',
                      immersive &&
                        '[--studio-bar-room:4rem] pt-(--studio-bar-room) has-[[data-full-bleed]]:pt-0 has-[[data-nav-kept]]:[--studio-bar-inset:0px] has-[[data-nav-kept]]:[--studio-bar-room:0px]',
                    )}
                  >
                    <Outlet />
                  </div>
                </div>
              </CommandPaletteProvider>
            </FrameContext.Provider>
          </SectionNavPresenceContext.Provider>
        </SectionNavContext.Provider>
      </ColorModeContext.Provider>
      <NavigationProgress />
      <Toaster />
    </TooltipProvider>
  );
}
