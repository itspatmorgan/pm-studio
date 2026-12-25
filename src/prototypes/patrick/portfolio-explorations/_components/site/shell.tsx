import type { ReactNode } from 'react';
import { social } from '@/systems/website/components/site-shell';
import { BrandMark } from '../brand-mark';
import { measure, serif } from '../book';
import { ThemeToggle } from '../chrome';
import { link, Out } from '../grid';
import { brandInks, Inks } from '../inks';
import wow from '../wow.module.css';
import styles from './site.module.css';

// What a page of the site has around it: the running head and the foot.

/** The width everything on the site is set to. */
export const wide = measure;

const item = 'flex h-full items-center whitespace-nowrap border-b-2 border-transparent pt-0.5 transition-colors hover:border-(--pen)';

function Head() {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground/20 bg-background text-[14px]">
      <div className={`${wide} flex h-14 items-stretch justify-between md:h-16`}>
        <a href="https://itspatmorgan.com" aria-label="Patrick Morgan, home" className="flex items-center gap-3 font-medium whitespace-nowrap">
          <BrandMark className="size-9" />
          <span className="max-sm:hidden">Patrick Morgan</span>
        </a>
        <nav aria-label="Main" className="flex items-stretch gap-4 sm:gap-6 lg:gap-8">
          <a href="https://itspatmorgan.com/work" className={item}>Work</a>
          <a href="https://itspatmorgan.com/design-studio" className={`${item} max-md:hidden`}>Design Studio</a>
          <a href="https://itspatmorgan.com/writing" className={item}>Writing</a>
          <a href="https://itspatmorgan.com/about" className={item}>About</a>
          <a href="mailto:pm@itspatmorgan.com" className={`${item} max-sm:hidden`}>Email</a>
          <ThemeToggle className="-mr-2.5 size-9 self-center" />
        </nav>
      </div>
    </header>
  );
}

const ways = [['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const;

function Foot() {
  return (
    <footer className="mt-(--brand-section) border-t border-foreground/20">
      <div className={`${wide} pt-16 pb-8 md:pt-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-10">
          <p className={`${serif} text-[3rem] leading-[1.05] font-[380] tracking-[-0.02em] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]`}>Want to talk?</p>
          <a href="mailto:pm@itspatmorgan.com" className={`${styles.button} inline-flex h-14 items-center px-8 text-[17px] transition-opacity hover:opacity-85`}>Email me</a>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-foreground/20 pt-5 text-[15px] md:mt-16">
          {ways.map(([name, href]) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>{name} <Out /></a>
            </li>
          ))}
          <li className="text-pretty text-muted-foreground lg:ml-auto">Set in Newsreader and Geist. Made with <a href="https://itspatmorgan.com/design-studio" className={link}>Design Studio</a> in Los Angeles.</li>
        </ul>
      </div>
    </footer>
  );
}

export function Site({ children }: { children: ReactNode }) {
  return (
    <Inks value={brandInks}>
      <div className={`${wow.paper} ${styles.site}`}>
        <Head />
        <main className={styles.body}>{children}</main>
        <Foot />
      </div>
    </Inks>
  );
}
