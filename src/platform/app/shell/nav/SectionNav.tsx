// The container every section's navigation is built in: the panel beside the page (Prototypes, the
// system content, Systems, and any module's section). It supplies the sidebar colors, the border, an accessible name, and a
// width you can drag (remembered, and the same for every section), and it hides when the rail's
// toggle (or ⌘;) hides navigation, for every section alike. What goes inside is up to the
// section: a NavHeader (NavHeader.tsx) on top, then a list or tree (NavList.tsx, FileTree.tsx).
// How it sits is useSectionNav's mode (appPrefs.ts): a column beside the page in the studio frame; in the immersive
// frame on a wider screen a panel floating at the left, below the bar, with the page beside it (frame.tsx); and on a
// phone a sheet that fills the screen below the top bar (or the immersive bar), open only when asked for, which
// following a link in closes. `onePart` says what it navigates has only one part to open, which then opens full
// screen, with the navigation hidden until asked for.
// The sheet scales everything in it by the same step (text, icons, spacing), so it keeps the desktop
// navigation's balance at a size read and tapped on a phone; rows also get more height (navRow.ts).
import { useContext, useLayoutEffect, type MouseEvent, type ReactNode } from 'react';
import {
  NAV_WIDTH,
  SectionNavPresenceContext,
  useSectionNavState,
  useSectionNavWidth,
} from '@/platform/app/shell/appPrefs';
import { cn } from '#studio/runtime';
import { useFrame } from '@/platform/app/shell/frame';

export function SectionNav({
  label,
  onePart = false,
  children,
}: {
  label: string;
  onePart?: boolean;
  children: ReactNode;
}) {
  const { width, resizing, handleProps } = useSectionNavWidth();
  const { open, close, mode } = useSectionNavState();
  const { frame } = useFrame();
  const immersive = frame === 'immersive';
  // Present on the page even while hidden, so the rail can offer to show it again.
  const register = useContext(SectionNavPresenceContext);
  // Before the first paint, so a page that opens full screen never shows its navigation first.
  useLayoutEffect(() => {
    register({ present: true, onePart });
    return () => register({ present: false, onePart });
  }, [register, onePart]);
  if (!open || frame === 'alone') return null;
  const closeOnLink = (e: MouseEvent) => e.target instanceof Element && e.target.closest('a[href]') && close();
  if (mode === 'sheet')
    return (
      <aside
        aria-label={label}
        onClick={closeOnLink}
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-hidden surface-docked',
          // Below the top bar; the immersive bar floats over the sheet's top instead.
          immersive ? 'top-0 pt-16' : 'top-12 border-t border-sidebar-border',
        )}
      >
        <div style={{ zoom: 7 / 6 }} className='flex min-h-0 flex-1 flex-col'>
          {children}
        </div>
      </aside>
    );
  // Beside the page: a column, or immersive a panel floating below the bar (rounded, inset from the window's edges).
  const floating = mode === 'floating';
  return (
    <aside
      aria-label={label}
      style={{ width }}
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden',
        // Above the page beside it, so its shadow isn't painted over.
        floating && 'z-10',
        floating ? 'mt-16 mb-3 ml-3 rounded-xl surface-panel' : 'border-r border-sidebar-border surface-docked',
      )}
    >
      {children}
      {/* The resize handle: a thin strip over the right border that highlights on hover. */}
      <div
        role='separator'
        aria-orientation='vertical'
        aria-label={`Resize ${label.toLowerCase()}`}
        aria-valuenow={width}
        aria-valuemin={NAV_WIDTH.min}
        aria-valuemax={NAV_WIDTH.max}
        title='Drag to resize. Double-click to reset.'
        tabIndex={0}
        {...handleProps}
        className={cn(
          'absolute inset-y-0 right-0 z-20 w-1.5 cursor-col-resize touch-none',
          'after:absolute after:inset-y-0 after:right-0 after:w-px after:transition-colors',
          'hover:after:bg-sidebar-ring focus-visible:outline-none focus-visible:after:bg-sidebar-ring',
          resizing && 'after:bg-sidebar-ring',
        )}
      />
    </aside>
  );
}
