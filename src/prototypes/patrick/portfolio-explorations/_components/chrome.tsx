import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { Format } from '@/systems/website/components/case-study';
import { HugeiconsIcon, Moon02Icon, Sun03Icon } from '@/systems/website/libraries/icons';
import { JobReview } from '@/systems/website/components/sublime';
import { QueryBuilderDemo } from '@/systems/website/components/query-builder';
import { Workspace } from '@/systems/website/components/studio-case';
import { AgentFlow } from '@/systems/website/components/expansion';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Logo } from '@/systems/website/components/logo';
import { studioUrl, type work } from './content';

// Pieces both homepage directions share: the live demos, the clock, the theme switch and the Unknown Arts mark.

export type Demo = { slug: (typeof work)[number]['slug']; product: string; Scene: ComponentType };
export const demos: Demo[] = [
  { slug: 'sublime-agents', product: 'sb', Scene: JobReview },
  { slug: 'design-studio', product: 'sc', Scene: Workspace },
  { slug: 'query-language', product: '', Scene: QueryBuilderDemo },
  { slug: 'expansion', product: 'xp', Scene: AgentFlow },
];
export const WIDE: Format = { width: 1600, height: 960, inset: 112, top: 80, ring: 16 };
export const SQUARE: Format = { width: 1080, height: 1080, inset: 56, top: 56, ring: 14 };

/** Los Angeles time, to the minute or the second. */
export function useLocalTime(seconds = false) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}) }),
      );
    update();
    const id = window.setInterval(update, seconds ? 1_000 : 15_000);
    return () => window.clearInterval(id);
  }, [seconds]);
  return time;
}

export function ThemeToggle({ className = '-mr-2 size-9' }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const dark = useDark(ref);
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`;
  const toggle = () => {
    const el = ref.current?.closest<HTMLElement>('[data-color-mode]');
    if (!el) return;
    const next = el.dataset.colorMode === 'dark' ? 'light' : 'dark';
    el.dataset.colorMode = next;
    el.style.colorScheme = next;
  };
  return (
    <button ref={ref} type="button" onClick={toggle} aria-label={label} title={label} className={`inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground ${className}`}>
      <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={16} />
    </button>
  );
}

/** The Unknown Arts mark: a peach U and an open triangle on black. */
export function UAMark({ className = 'size-9 rounded-[7px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="40" height="40" fill="#141311" />
      <path d="M9 12h9v10a4.5 4.5 0 0 1-9 0z" fill="#f1cfb0" />
      <path d="M26.5 12.5 33 27.5H20z" fill="none" stroke="#f1cfb0" strokeWidth="1.3" />
    </svg>
  );
}

/** One quiet row: the mark and name, then the places, the playground, the time in Los Angeles and the theme. */
export function TopBar({ className = '', inverse = false }: { className?: string; inverse?: boolean }) {
  const time = useLocalTime();
  const muted = inverse ? 'text-background/60' : 'text-muted-foreground';
  return (
    <header className={`flex items-center justify-between gap-6 text-[13px] ${className}`}>
      <a href="https://itspatmorgan.com" className="flex items-center gap-2 font-medium">
        <Logo className="size-5" />
        Patrick Morgan
      </a>
      <nav aria-label="Main" className={`flex items-center gap-5 ${muted} [&_a:hover]:text-current`}>
        <a href="https://itspatmorgan.com/work" className="transition-colors hover:text-foreground">Work</a>
        <a href="https://itspatmorgan.com/writing" className="transition-colors hover:text-foreground">Writing</a>
        <a href="https://itspatmorgan.com/about" className="hidden transition-colors sm:inline">About</a>
        <a href={studioUrl} target="_blank" rel="noopener" className="hidden transition-colors md:inline">Playground ↗</a>
        <span className="hidden font-mono text-[11px] tabular-nums md:inline">Los Angeles {time || '—'}</span>
        <ThemeToggle className="-mr-2 size-8" />
      </nav>
    </header>
  );
}
