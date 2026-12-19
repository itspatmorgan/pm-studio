import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { measure, STUDIO } from './book';
import { ThemeToggle } from './chrome';
import { scrollParent } from './work';

// The places and a way to write to him. It scrolls away with the page and comes back as soon as you scroll up, so
// nothing sits over the work while you're reading it, and nothing is ever more than a flick away.

const SITE = 'https://itspatmorgan.com';
const link = 'transition-colors hover:text-foreground';

export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [away, setAway] = useState(false);
  const [lifted, setLifted] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const scroller = scrollParent(ref.current);
    const top = () => (scroller instanceof Element ? scroller.scrollTop : window.scrollY);
    let last = top();
    const onScroll = () => {
      const now = top();
      if (Math.abs(now - last) < 6 && now > 80) return;
      setAway(now > last && now > 80);
      setLifted(now > 80);
      last = now;
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header
      ref={ref}
      className={`sticky top-0 z-30 border-b bg-background text-[13px] transition-transform duration-300 focus-within:translate-y-0 motion-reduce:transition-none ${away ? '-translate-y-full' : ''} ${lifted ? 'border-foreground/15' : 'border-transparent'}`}
    >
      <div className={`${measure} flex items-center justify-between gap-6 py-3.5`}>
        <a href={SITE} className="flex items-center gap-2 font-medium whitespace-nowrap">
          <Logo className="size-5" />
          <span className="hidden sm:inline">Patrick Morgan</span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-4 text-muted-foreground sm:gap-6">
          <a href={`${SITE}/work`} className={link}>Work</a>
          <a href={STUDIO} className={link}>Studio</a>
          <a href={`${SITE}/writing`} className={link}>Writing</a>
          <a href={`${SITE}/about`} className={link}>About</a>
          <a href="mailto:pm@itspatmorgan.com" className="text-foreground underline decoration-foreground/30 underline-offset-[5px] transition-colors hover:decoration-foreground">Email</a>
          <ThemeToggle className="-mr-2 size-8" />
        </nav>
      </div>
    </header>
  );
}
