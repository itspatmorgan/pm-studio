import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeadContent, Outlet, useRouterState } from '@tanstack/react-router';
import MainNav from '@/platform/app/shell/MainNav';
import { TooltipProvider } from '@/platform/systems/studio/components/tooltip';
import { Toaster } from '@/platform/systems/studio/components/toast';
import { CommandPaletteProvider } from '@/platform/app/shell/CommandPalette';
import {
  ColorModeContext,
  SectionNavContext,
  SectionNavPresenceContext,
  useColorMode,
  useSectionNav,
} from '@/platform/app/shell/appPrefs';

import NavigationProgress from './NavigationProgress';
import { FrameContext, ImmersiveMark, useFrameState } from './frame';

// The root route's layout: the rail (a top bar on a phone), the current page, and the ⌘K palette.
export default function App() {
  const { preference, setPreference } = useColorMode();
  const colorModeState = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);
  const sectionNav = useSectionNav();
  // How many section navigations are on the page (each SectionNav registers itself), so the rail
  // offers its hide/show toggle exactly when there is one.
  const [navs, setNavs] = useState(0);
  const registerNav = useCallback((present: boolean) => setNavs(n => n + (present ? 1 : -1)), []);
  // Going somewhere closes the phone navigation sheet.
  const pathname = useRouterState({ select: s => s.location.pathname });
  const { close } = sectionNav;
  useEffect(close, [pathname, close]);
  const navState = useMemo(() => ({ open: sectionNav.open, close }), [sectionNav.open, close]);
  // What of the studio is around the page (frame.tsx): the rail, unless it's immersive or there's no studio to show.
  const frame = useFrameState();

  return (
    <TooltipProvider>
      <HeadContent />
      <ColorModeContext.Provider value={colorModeState}>
        <SectionNavContext.Provider value={navState}>
          <SectionNavPresenceContext.Provider value={registerNav}>
            <FrameContext.Provider value={frame}>
              <CommandPaletteProvider>
                <div
                  className={sectionNav.phone ? 'flex h-dvh flex-col overflow-hidden' : 'flex h-dvh overflow-hidden'}
                >
                  {frame.frame !== 'immersive' && (
                    <MainNav
                      sectionNav={navs > 0 ? sectionNav : null}
                      phone={sectionNav.phone}
                      downloaded={frame.frame === 'downloaded'}
                    />
                  )}
                  <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-auto overscroll-contain'>
                    <Outlet />
                  </div>
                </div>
                <ImmersiveMark />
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
