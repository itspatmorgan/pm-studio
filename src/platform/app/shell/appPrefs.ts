// App UI preferences, saved in localStorage so they survive a reload.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { addressTheme } from '@/platform/app/shell/scenes';

const COLOR_MODE_KEY = 'design-studio:color-mode'; // "light" | "dark"; unset = follow the system
const SECTION_NAV_KEY = 'design-studio:section-nav'; // "open" | "closed"
const SECTION_NAV_KEPT_KEY = 'design-studio:section-nav-kept'; // "kept" | unset: kept open beside the page when immersive
const SECTION_NAV_WIDTH_KEY = 'design-studio:section-nav-width'; // pixels
const SHOW_ALL_FILES_KEY = 'design-studio:show-all-files'; // "shown" | "hidden"

const systemMode = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

// Studio follows the device's light or dark mode unless you pick one in search (⌘K, Appearance). Rendered
// systems resolve it within their ThemeScope. An address can ask for a mode (?studio-theme=dark, scenes.ts)
// without saving it, and it wins for that page load.
export type ColorPreference = 'light' | 'dark' | 'system';
const savedPreference = (): ColorPreference => {
  const saved = localStorage.getItem(COLOR_MODE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
};

export function useColorMode() {
  const [address] = useState(addressTheme);
  const [preference, setPreferenceState] = useState(savedPreference);
  const [system, setSystem] = useState(systemMode);
  const colorMode = address ?? (preference === 'system' ? system : preference);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', colorMode === 'dark');
  }, [colorMode]);

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystem(systemMode());
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const setPreference = useCallback((next: ColorPreference) => {
    const apply = () =>
      flushSync(() => {
        if (next === 'system') localStorage.removeItem(COLOR_MODE_KEY);
        else localStorage.setItem(COLOR_MODE_KEY, next);
        setPreferenceState(next);
      });
    // Cross-fade when the browser supports it and motion is welcome.
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else apply();
  }, []);

  return { colorMode, preference, setPreference };
}

// The color mode preference, for the search palette's Appearance commands.
export const ColorModeContext = createContext<{
  preference: ColorPreference;
  setPreference: (preference: ColorPreference) => void;
}>({ preference: 'system', setPreference: () => {} });

// True when focus is in a text field, so shortcuts don't steal keystrokes.
export const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

// Phone width: below Tailwind's `sm`. The shell turns its rail into a top bar and the section navigation
// into a sheet, and views whose system declares no screen this narrow are scaled to fit (view/ViewFrame.tsx).
const PHONE_QUERY = '(max-width: 639px)';
export function usePhone() {
  return useSyncExternalStore(
    listener => {
      const query = matchMedia(PHONE_QUERY);
      query.addEventListener('change', listener);
      return () => query.removeEventListener('change', listener);
    },
    () => matchMedia(PHONE_QUERY).matches,
  );
}

// The section navigation's open/closed state, shared by every section (Prototypes, the system content,
// Systems, and any module's section). ⌘; (Ctrl+; on Windows) and the rail's toggle change it. Over the page
// instead (`overlay`: on a phone, and in the immersive frame, frame.tsx) it is closed until asked for, not saved,
// and closed again by Escape or by going somewhere (App.tsx, SectionNav.tsx).
// Where it can be kept (`keepable`: the immersive frame on a wider screen), a person can keep it open instead: it then
// sits beside the page, stays open as they go from page to page, and opens by itself on the next visit (`kept`, saved).
// The bar's toggle still hides and shows it; turning keeping off makes it a panel over the page again.
export function useSectionNav(overlay: boolean, keepable: boolean) {
  const [open, setOpen] = useState(() => localStorage.getItem(SECTION_NAV_KEY) !== 'closed');
  const [keep, setKeep] = useState(() => localStorage.getItem(SECTION_NAV_KEPT_KEY) === 'kept');
  const kept = overlay && keepable && keep;
  const [sheet, setSheet] = useState(kept);
  const keptRef = useRef(kept);
  useLayoutEffect(() => {
    keptRef.current = kept;
  }, [kept]);

  useEffect(() => {
    localStorage.setItem(SECTION_NAV_KEY, open ? 'open' : 'closed');
  }, [open]);

  const toggle = useCallback(() => (overlay ? setSheet(o => !o) : setOpen(o => !o)), [overlay]);
  // Going somewhere, Escape and a click beside it close it over the page, but not where it's kept.
  const close = useCallback(() => {
    if (!keptRef.current) setSheet(false);
  }, []);
  const toggleKept = useCallback(() => {
    setKeep(k => {
      if (k) localStorage.removeItem(SECTION_NAV_KEPT_KEY);
      else localStorage.setItem(SECTION_NAV_KEPT_KEY, 'kept');
      return !k;
    });
  }, []);
  // Leaving the overlay (a wider window, or the studio frame) closes it, so it doesn't reappear by itself; coming
  // where it's kept opens it.
  useEffect(() => {
    if (!overlay) setSheet(false);
  }, [overlay]);
  useEffect(() => {
    if (kept) setSheet(true);
  }, [kept]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const inSourceEditor = e.target instanceof HTMLElement && Boolean(e.target.closest('.cm-editor'));
      if (
        e.key !== ';' ||
        !(e.metaKey || e.ctrlKey) ||
        e.altKey ||
        e.shiftKey ||
        e.repeat ||
        e.isComposing ||
        (isTyping(e.target) && !inSourceEditor)
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      toggle();
    };
    // Handle the reserved navigation shortcut before the editor's own key handling.
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [toggle]);

  useEffect(() => {
    if (!overlay || !sheet) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlay, sheet, close]);

  return { open: overlay ? sheet : open, toggle, close, overlay, keepable: overlay && keepable, kept, toggleKept };
}

// Whether the prototype navigation lists every file, not just what the app opens (dev only). Shared
// by the tree that shows it and the menu that switches it, and the same for every prototype.
const showAllListeners = new Set<() => void>();
export function useShowAllFiles() {
  const showAll = useSyncExternalStore(
    listener => {
      showAllListeners.add(listener);
      return () => {
        showAllListeners.delete(listener);
      };
    },
    () => localStorage.getItem(SHOW_ALL_FILES_KEY) === 'shown',
  );
  const toggle = useCallback(() => {
    localStorage.setItem(SHOW_ALL_FILES_KEY, localStorage.getItem(SHOW_ALL_FILES_KEY) === 'shown' ? 'hidden' : 'shown');
    showAllListeners.forEach(listener => listener());
  }, []);
  return [showAll, toggle] as const;
}

// Whether the section navigation is showing, whether it opens over the page, and how to close it there, and whether
// it can be kept open beside the page instead, and is. Each SectionNav (shell/nav/) reads it and hides itself.
export const SectionNavContext = createContext<{
  open: boolean;
  close: () => void;
  overlay: boolean;
  keepable: boolean;
  kept: boolean;
  toggleKept: () => void;
}>({
  open: true,
  close: () => {},
  overlay: false,
  keepable: false,
  kept: false,
  toggleKept: () => {},
});
export const useSectionNavState = () => useContext(SectionNavContext);

// A SectionNav tells the shell it is on the page, hidden or not, so the rail shows the toggle
// exactly when there is a navigation to toggle.
export const SectionNavPresenceContext = createContext<(present: boolean) => void>(() => {});

// The section navigation's width, the same for every section. Drag its right edge (or focus the edge and use the
// arrow keys) to resize; double-click or Enter resets it. Saved when you let go.
export const NAV_WIDTH = { default: 220, min: 180, max: 420 };
const clampWidth = (w: number) => Math.min(NAV_WIDTH.max, Math.max(NAV_WIDTH.min, Math.round(w)));

export function useSectionNavWidth() {
  const [width, setWidth] = useState(() => {
    const saved = Number(localStorage.getItem(SECTION_NAV_WIDTH_KEY));
    return saved ? clampWidth(saved) : NAV_WIDTH.default;
  });
  const [resizing, setResizing] = useState(false);

  useEffect(() => {
    if (!resizing) localStorage.setItem(SECTION_NAV_WIDTH_KEY, String(width));
  }, [width, resizing]);

  // While dragging, keep the resize cursor everywhere and stop text from being selected.
  useEffect(() => {
    if (!resizing) return;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [resizing]);

  const handleProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = width;
      setResizing(true);
      const onMove = (m: PointerEvent) => setWidth(clampWidth(startWidth + m.clientX - startX));
      const onUp = () => {
        setResizing(false);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    onDoubleClick: () => setWidth(NAV_WIDTH.default),
    onKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => {
      const step = e.shiftKey ? 24 : 8;
      const next = {
        ArrowLeft: width - step,
        ArrowRight: width + step,
        Home: NAV_WIDTH.min,
        End: NAV_WIDTH.max,
        Enter: NAV_WIDTH.default,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      setWidth(clampWidth(next));
    },
  };

  return { width, resizing, handleProps };
}
