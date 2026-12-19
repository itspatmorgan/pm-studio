import { useEffect, useRef } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { measure } from './book';
import { ThemeToggle } from './chrome';
import { Pixel, usePixel } from './pixel-line';
import { scrollParent } from './work';

// The page's parts and where you are in them. One pixel sits under the part you're reading and steps along its name as
// you go, from his own name at the top to Email at the end, so the nav is also the page's progress.

const SITE = 'https://itspatmorgan.com';
const link = 'cursor-pointer transition-colors hover:text-foreground aria-[current]:text-foreground';

const parts = [
  { id: 'work', name: 'Work' },
  { id: 'design-studio', name: 'Studio' },
  { id: 'experiments', name: 'Experiments' },
  { id: 'writing', name: 'Writing' },
];
const order = ['top', ...parts.map(p => p.id), 'contact'];

export function Nav({ go }: { go: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const { pixel, place } = usePixel(row);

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
      const end = left < 4;
      if (end) at = order.length - 1;
      const from = tops[at];
      const to = tops[at + 1] ?? from + window.innerHeight;
      const through = end ? 1 : at === 0 ? (scrolled(scroller) / Math.max(1, scrolled(scroller) + to - line)) : (line - from) / Math.max(1, to - from);
      words.forEach((w, i) => (i === at ? w?.setAttribute('aria-current', 'true') : w?.removeAttribute('aria-current')));
      place(words[at], through);
      header.toggleAttribute('data-lifted', scrolled(scroller) > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    void document.fonts?.ready.then(onScroll);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [place]);

  return (
    <header ref={ref} className="sticky top-0 z-30 border-b border-transparent bg-background text-[13px] transition-colors data-lifted:border-foreground/15">
      <div ref={row} className={`${measure} relative flex items-center justify-between gap-5 py-3`}>
        <button type="button" onClick={() => go('top')} aria-label="Patrick Morgan, top of the page" className="flex cursor-pointer items-center gap-2 font-medium whitespace-nowrap">
          <Logo className="size-5" />
          <span data-goes="top" className="hidden py-1 md:inline">Patrick Morgan</span>
        </button>
        <nav aria-label="Page" className="flex items-center gap-4 text-muted-foreground sm:gap-6">
          {parts.map(p => (
            <button key={p.id} type="button" data-goes={p.id} onClick={() => go(p.id)} className={`${link} py-1`}>
              {p.name}
            </button>
          ))}
          <a href={`${SITE}/about`} className={`${link} hidden py-1 sm:block`}>About</a>
          <a href="mailto:pm@itspatmorgan.com" data-goes="contact" className={`${link} hidden py-1 sm:block`}>Email</a>
          <ThemeToggle className="-mr-2 size-8" />
        </nav>
        <Pixel ref={pixel} />
      </div>
    </header>
  );
}

const scrolled = (scroller: ReturnType<typeof scrollParent>) => (scroller instanceof Element ? scroller.scrollTop : window.scrollY);
