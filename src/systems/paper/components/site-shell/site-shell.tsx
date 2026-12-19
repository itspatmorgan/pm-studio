import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { HugeiconsIcon, Moon02Icon, Sun03Icon } from '../../libraries/icons';
import { Button } from '../button';
import { Mark } from '../mark';
import { wide } from '../section';
import { scrollParent, useDark } from '../theme-hooks';
import { link, Out, statement } from '../type';
import styles from './site-shell.module.css';

// What every page has around it: a running head with the few places there are, and a foot that asks one thing.

export const social = {
  newsletter: 'https://www.unknownarts.com',
  linkedin: 'https://www.linkedin.com/in/itspatmorgan',
  x: 'https://x.com/itspatmorgan',
  github: 'https://github.com/itspatmorgan',
};
const EMAIL = 'mailto:pm@itspatmorgan.com';
const ways = [['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const;

export type Page = { id: string; name: string; /** Its view in the prototype. */ to: string };
const item = 'flex h-full items-center whitespace-nowrap border-b-2 border-transparent pt-0.5 transition-colors hover:border-(--pen) aria-[current=page]:border-(--pen)';

export function ThemeToggle({ className = '' }: { className?: string }) {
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
    <button ref={ref} type="button" onClick={toggle} aria-label={label} title={label} className={`inline-flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground ${className}`}>
      <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={16} />
    </button>
  );
}

export function SiteShell({ home, pages, current, colophon, children }: { /** The front page's view. */ home: string; pages: Page[]; /** The place this page is in. */ current?: string; /** The view that says how the site is made, linked from the foot. */ colophon?: string; children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  // A page come to from another starts at its top.
  useEffect(() => {
    if (page.current) (scrollParent(page.current) ?? window).scrollTo(0, 0);
  }, []);
  return (
    <div ref={page} className={styles.page}>
      <header className="sticky top-0 z-30 border-b border-foreground/20 bg-background text-[14px]">
        <div className={`${wide} flex h-14 items-stretch justify-between md:h-16`}>
          <Link to={home} aria-label="Patrick Morgan, home" aria-current={current === 'home' ? 'page' : undefined} className="flex items-center gap-3 font-medium whitespace-nowrap">
            <Mark className="size-9" />
            <span className="max-md:hidden">Patrick Morgan</span>
          </Link>
          <nav aria-label="Main" className="flex items-stretch gap-4 sm:gap-6 lg:gap-8">
            {pages.map(p => <Link key={p.id} to={p.to} aria-current={current === p.id ? 'page' : undefined} className={item}>{p.name}</Link>)}
            <a href={EMAIL} className={`${item} max-sm:hidden`}>Email</a>
            <ThemeToggle className="-mr-2.5 size-9 self-center max-sm:-ml-2" />
          </nav>
        </div>
      </header>
      <main className={styles.body}>{children}</main>
      <footer className="mt-(--section) border-t border-foreground/20">
        <div className={`${wide} pt-16 pb-8 md:pt-24`}>
          <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-10">
            <p className={`${statement} text-[3rem] leading-[1.05] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>Want to talk?</p>
            <Button href={EMAIL} size="large">Email me</Button>
          </div>
          <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-foreground/20 pt-5 text-[15px] md:mt-16">
            {ways.map(([name, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>{name} <Out /></a>
              </li>
            ))}
            {colophon && <li className="sm:ml-auto"><Link to={colophon} aria-current={current === 'colophon' ? 'page' : undefined} className={link}>Colophon</Link></li>}
          </ul>
        </div>
      </footer>
    </div>
  );
}
