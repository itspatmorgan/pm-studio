// The container every section's navigation is built in: the panel beside the page (Prototypes, the
// system content, Systems, and any module's section). It supplies the sidebar colors, the border, an accessible name, and a
// width you can drag (remembered, and the same for every section), and it hides when the rail's
// toggle (or ⌘;) hides navigation, for every section alike. What goes inside is up to the
// section: a NavHeader (NavHeader.tsx) on top, then a list or tree (NavList.tsx, FileTree.tsx).
// Over the page (useSectionNav's overlay) it opens only when asked for, and following a link in it closes it: on a
// phone a sheet that fills the screen below the top bar (or the immersive bar), and in the immersive frame on a
// wider screen a panel floating at the left, closed again by a click beside it (frame.tsx).
// The sheet scales everything in it by the same step (text, icons, spacing), so it keeps the desktop
// navigation's balance at a size read and tapped on a phone; rows also get more height (navRow.ts).
// Immersive on a wider screen, the panel offers Keep open (appPrefs.ts, useSectionNav): kept, it's a column beside the
// page, as in the studio frame, with the bar floating over its top, and it stays open from page to page.
import { useContext, useEffect, type MouseEvent, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { PinIcon } from '@hugeicons/core-free-icons';
import {
  NAV_WIDTH,
  SectionNavPresenceContext,
  usePhone,
  useSectionNavState,
  useSectionNavWidth,
} from '@/platform/app/shell/appPrefs';
import { cn } from '#studio/runtime';
import { useFrame } from '@/platform/app/shell/frame';
import { navRow, navRowState } from './navRow';

// The panel's last row: keep the navigation open beside the page, or let it open over the page again.
function KeepOpen({ kept, onToggle }: { kept: boolean; onToggle: () => void }) {
  return (
    <div className='shrink-0 border-t border-sidebar-border py-1.5'>
      <button
        type='button'
        aria-pressed={kept}
        onClick={e => {
          // Not a link, so it doesn't close the panel it's in.
          e.stopPropagation();
          onToggle();
        }}
        className={cn(navRow, navRowState(kept), 'px-2 font-normal')}
      >
        <HugeiconsIcon icon={PinIcon} aria-hidden='true' className='size-3.5 shrink-0' />
        Keep open
      </button>
    </div>
  );
}

export function SectionNav({ label, children }: { label: string; children: ReactNode }) {
  const { width, resizing, handleProps } = useSectionNavWidth();
  const { open, close, overlay, keepable, kept, toggleKept } = useSectionNavState();
  const phone = usePhone();
  const { frame } = useFrame();
  const immersive = frame === 'immersive';
  // Present on the page even while hidden, so the rail can offer to show it again.
  const register = useContext(SectionNavPresenceContext);
  useEffect(() => {
    register(true);
    return () => register(false);
  }, [register]);
  if (!open || frame === 'alone') return null;
  const closeOnLink = (e: MouseEvent) => e.target instanceof Element && e.target.closest('a[href]') && close();
  if (overlay && phone)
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
  if (overlay && !kept)
    return (
      <>
        <div aria-hidden className='fixed inset-0 z-30' onClick={close} />
        <aside
          aria-label={label}
          onClick={closeOnLink}
          style={{ width }}
          className='fixed top-16 bottom-3 left-3 z-40 flex flex-col overflow-hidden rounded-xl surface-panel animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none'
        >
          {children}
          {keepable && <KeepOpen kept={false} onToggle={toggleKept} />}
        </aside>
      </>
    );
  // Beside the page: the studio frame's column, or the one kept open when immersive, whose top the bar floats over.
  return (
    <aside
      aria-label={label}
      style={{ width }}
      data-nav-kept={kept ? '' : undefined}
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden border-r border-sidebar-border surface-docked',
        kept && 'pt-16',
      )}
    >
      {children}
      {kept && <KeepOpen kept onToggle={toggleKept} />}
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
