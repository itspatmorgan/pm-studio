import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { wide } from '@/systems/uads/components/section';
import { useReduced } from '@/systems/uads/components/theme-hooks';
import { caption, heading } from '@/systems/uads/components/type';
import styles from './myth.module.css';

// The About page's own moments, beside the vane under its title (Paper's Ovid set): the line, set large, its English arriving as
// it's read. They're still where motion is reduced or the page is embedded.

const embedded = () => typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';

/** Whether it has come on screen; it stays true once it has. */
function useSeen(ref: RefObject<Element | null>, at = 0.5) {
  const reduced = useReduced();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced || embedded()) return setSeen(true);
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), watch.disconnect()), { threshold: at });
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, at, reduced]);
  return seen;
}

/* --- The line, set large, its English as it's read. ------------------------------------------------------------------- */

export function TheLine({ note }: { /** What follows its source, if anything. */ note?: ReactNode }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const seen = useSeen(ref, 0.8);
  return (
    <blockquote ref={ref} className={`${wide} my-(--section) text-center`}>
      <p lang="la" className={`${heading} mx-auto max-w-[17em] italic`}>
        Et ignotas animum dimittit in artes, naturamque novat.
      </p>
      <p className={`${styles.english} ${seen ? styles.on : ''} mt-5 font-serif text-[1.25rem] text-balance leading-[1.4] text-muted-foreground md:text-[1.5rem]`}>He sets his mind to unknown arts, and makes nature new.</p>
      <footer className={`${caption} mt-4 text-[14px] not-italic`}>Ovid, Metamorphoses VIII.188–189{note && <> · {note}</>}</footer>
    </blockquote>
  );
}

/* --- The heat: the page warms around the paragraph about the sun, and cools again past it. ------------------------------- */

/** Set inside a paragraph: its light rises as the paragraph reaches the middle of the window. */
export function Heat() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (embedded()) return;
    if (reduced) return void (el.style.opacity = '0.55');
    let [raf, heat] = [0, 0];
    const tick = () => {
      raf = 0;
      const box = el.parentElement?.getBoundingClientRect();
      if (!box) return;
      const d = (box.top + box.height / 2 - window.innerHeight * 0.5) / (window.innerHeight * 0.45);
      const want = Math.exp(-d * d * 1.6);
      heat += (want - heat) * 0.12;
      el.style.opacity = heat.toFixed(3);
      if (Math.abs(want - heat) > 0.002) raf = requestAnimationFrame(tick);
    };
    const wake = () => void (raf ||= requestAnimationFrame(tick));
    document.addEventListener('scroll', wake, { capture: true, passive: true });
    window.addEventListener('resize', wake);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('scroll', wake, { capture: true });
      window.removeEventListener('resize', wake);
    };
  }, [reduced]);
  return <span ref={ref} aria-hidden="true" className={`${styles.heat} mix-blend-multiply dark:mix-blend-screen dark:[--heat-strength:22%]`} />;
}
