import { useEffect, useRef } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { measure } from './book';
import { ThemeToggle } from './chrome';
import { scrollParent } from './work';
import styles from './wow.module.css';

// The page's running head, small and plain so the page's own type leads, over a hairline from edge to edge. The part you're reading is in full ink. His name joins the mark once the large one has scrolled away.

const SITE = 'https://itspatmorgan.com';
const link = 'cursor-pointer transition-colors hover:text-foreground aria-[current]:text-foreground';

const parts = [
  { id: 'work', name: 'Work' },
  { id: 'design-studio', name: 'Studio' },
  { id: 'projects', name: 'Projects' },
  { id: 'writing', name: 'Writing' },
];
const order = ['top', ...parts.map(p => p.id), 'contact'];

export function Nav({ go }: { go: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    const page = header?.parentElement;
    if (!header || !page) return;
    const scroller = scrollParent(header);
    const sections = order.map(id => page.querySelector<HTMLElement>(`[data-part="${id}"]`));
    const words = order.map(id => header.querySelector<HTMLElement>(`[data-goes="${id}"]`));
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      const tops = sections.map(s => s?.getBoundingClientRect().top ?? Infinity);
      const left = scroller instanceof Element ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop : document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      let at = 0;
      tops.forEach((top, i) => {
        if (top <= line) at = i;
      });
      // The last part is shorter than the screen, so the end of the page is its turn.
      if (left < 4) at = order.length - 1;
      words.forEach((w, i) => (i === at ? w?.setAttribute('aria-current', 'true') : w?.removeAttribute('aria-current')));
      header.toggleAttribute('data-lifted', (page.querySelector('h1')?.getBoundingClientRect().bottom ?? 0) < 50);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header ref={ref} className={`${styles.paper} group/nav sticky top-0 z-30 border-b border-foreground/15 bg-background text-[13px] sm:text-[14px]`}>
      <div className={measure}>
        <div className="flex h-14 items-center justify-between gap-4 md:h-16">
          <button type="button" data-goes="top" onClick={() => go('top')} aria-label="Patrick Morgan, top of the page" className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap">
            <Logo className="size-7 md:size-8" />
            <span className="hidden -translate-x-1 opacity-0 transition duration-300 group-data-lifted/nav:translate-x-0 group-data-lifted/nav:opacity-100 motion-reduce:transition-none md:inline">Patrick Morgan</span>
          </button>
          <nav aria-label="Page" className="flex items-center gap-3.5 text-muted-foreground sm:gap-7">
            {parts.map(p => (
              <button key={p.id} type="button" data-goes={p.id} onClick={() => go(p.id)} className={link}>
                {p.name}
              </button>
            ))}
            <a href={`${SITE}/about`} className={`${link} hidden sm:block`}>About</a>
            <a href="mailto:pm@itspatmorgan.com" data-goes="contact" className={`${link} hidden sm:block`}>Email</a>
            <ThemeToggle className="-mr-2 size-8" />
          </nav>
        </div>
      </div>
    </header>
  );
}
