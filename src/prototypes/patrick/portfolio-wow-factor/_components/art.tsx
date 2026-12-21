import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { usePatternInks } from './inks';
import { scrollParent } from './work';

// Pattern Engine art that starts drawing only once it comes near the view, and then stays. Each drawing holds a
// WebGL context and a browser keeps about sixteen for the whole page, so a canvas of these views, each starting
// every drawing it has at once, blanked the oldest ones. An embed is also held still soon after it loads, partway
// through the art drawing itself in, so there it shows the finished picture from the start.
const embedded = document.documentElement.dataset.previewSurface === 'embed';

export function Art(props: ComponentProps<typeof PatternArt>) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const inks = usePatternInks();
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const scroller = scrollParent(el);
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      root: scroller instanceof Element ? scroller : null,
      rootMargin: '200px 0px',
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [near]);
  return (
    <div ref={ref} className="absolute inset-0">
      {near && <PatternArt colors={inks} {...props} motion={embedded ? false : props.motion} />}
    </div>
  );
}
