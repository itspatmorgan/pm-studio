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
  type NavPresence,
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
  const frame = useFrameState(where);
  const phone = usePhone();
  const immersive = frame.frame === 'immersive';
  // How many section navigations are on the page (each SectionNav registers itself), so the rail offers its hide/show
  // toggle exactly when there is one, and how many navigate something with only one part, which opens full screen.
  const [navs, setNavs] = useState({ present: 0, onePart: 0 });
  const registerNav = useCallback(
    ({ present, onePart }: NavPresence) =>
      setNavs(n => ({
        present: n.present + (present ? 1 : -1),
        onePart: n.onePart + (onePart ? (present ? 1 : -1) : 0),
      })),
    [],
  );
  // The section navigation is a sheet over the page on a phone, a panel floating beside it immersive, and a column
  // beside it in the studio (appPrefs.ts).
  const sectionNav = useSectionNav(phone ? 'sheet' : immersive ? 'floating' : 'column', {
    item: where.item,
    fullScreen: where.fullScreen || navs.onePart > 0,
  });
  // Going somewhere closes the phone navigation sheet.
  const { pathname } = where;
  const { close } = sectionNav;
  useEffect(close, [pathname, close]);
  const navState = useMemo(
    () => ({ open: sectionNav.open, close, mode: sectionNav.mode }),
    [sectionNav.open, close, sectionNav.mode],
  );
  // Immersive with the navigation floating beside the page, the bar sits over the navigation, so the page needs no room
  // for it.
  const besideNav = immersive && sectionNav.mode === 'floating' && sectionNav.open && navs.present > 0;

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
                    <MainNav sectionNav={navs.present > 0 ? sectionNav : null} phone={phone} where={where} />
                  )}
                  {/* Immersive, the bar floats over the page's top left, so a page starts below it, by
                      --studio-bar-room. A page that fills the window itself (data-full-bleed: a view's own page, a
                      canvas, a system's pages) gets all of it, and keeps its top clear of the bar by that room, or
                      its top left by --studio-bar-inset (ImmersiveBar.tsx). Beside the floating navigation the bar
                      is over the navigation, not the page, so the room is none. */}
                  <div
                    className={cn(
                      'flex min-h-0 min-w-0 flex-1 flex-col overflow-auto overscroll-contain',
                      immersive &&
                        (besideNav
                          ? '[--studio-bar-room:0px]'
                          : '[--studio-bar-room:4rem] pt-(--studio-bar-room) has-[[data-full-bleed]]:pt-0'),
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
