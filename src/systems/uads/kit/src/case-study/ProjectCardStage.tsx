import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { NativeStage } from './NativeStage';
import { useHostedTour } from './scene';
import type { DemoLoop } from './useDemoLoop';
// How a host sets a card playing comes with the card's frame.
export { DemoStart } from './useDemoLoop';

// The frame every project card's visual shares, after the feature cards on Stripe's and Linear's sites. Cards run 330 to 450 px wide, so
// a card is drawn at 400 × 225, close to the size it shows at, so type stays at real UI sizes and lines stay crisp. Two layers, no more:
// one large, simple panel behind (running off the right and bottom edges, which fade) and one small, crisp card in front, placed where
// the panel behind is empty, carrying the one thing to read. Both are built from the case study's real product components.
// A card on a `sheet` is drawn as the scenes are instead: two whole, square panels (`Panel`) on dotted paper, nothing faded or cut.
// A card rests on its last frame, which makes the point on its own, and plays only when hovered: from its first frame (always a
// complete one, nothing blank or hidden) back to that last frame, with no fade. It never starts on its own, so a card half on screen as
// the page loads is never caught mid-animation, and touch devices simply show the last frame. Cards pass a loop made with
// `useDemoLoop(timings, timings.length - 1, false, true)`, which starts on the last step, or, under `DemoStart` set to `first` (a
// host that plays it as it arrives, such as WorkCard), on its first. Set to `loop` (a case study's first slide, among demos that cycle)
// it plays over and over, and hands the TourHost around it a single step, so the slideshow can pause it like the rest. Reduced motion shows the last frame only.
// The card doesn't make itself inert: where it's one link (ProjectDemo, StudioHomeModule), its host wraps it in an inert element, and a
// studio that reviews it can still hover and select its parts.
export const CARD_W = 400;
export const CARD_H = 225;

/** Something standing on a card's sheet: a square panel with a hairline. The `front` one casts the card's one hatched shadow. `at` is the class that places it,
 *  and `className` the class for what's in it. */
export function Panel({ at, className = '', front, children }: { at: string; className?: string; /** The one to read, over the other. */ front?: boolean; children: ReactNode }) {
  return <div className={`pc-panel ${front ? 'is-front' : ''} ${at}`}>{front && <i />}<div className={className}>{children}</div></div>;
}

export function ProjectCardStage({ loop, label, sheet, className = '', width = CARD_W, height = CARD_H, children }: { loop: DemoLoop; label: string; /** The card brings its own ground, the site's dotted paper, and is drawn with `Panel`. */ sheet?: boolean; className?: string; width?: number; height?: number; children: ReactNode }) {
  // The hover listener is attached once and reads the loop through a ref, so it always sees the current step.
  const latest = useRef(loop);
  latest.current = loop;
  useEffect(() => {
    const card = latest.current.ref.current?.closest('[data-project-card]');
    if (!card) return;
    const replay = () => {
      const current = latest.current;
      if (!current.reduced && current.step === current.count - 1) current.replay();
    };
    card.addEventListener('mouseenter', replay);
    return () => card.removeEventListener('mouseenter', replay);
  }, []);
  useHostedTour({
    title: 'the picture', steps: [{ caption: label, ms: 0 }], current: 0, complete: false, cut: '',
    running: loop.playing && loop.visible && !loop.reduced, button: loop.reduced ? null : loop.playing ? 'pause' : 'play',
    jump: () => {}, press: loop.toggle,
  });
  return <figure className={`pc ${sheet ? 'is-sheet' : ''} ${className}`} ref={loop.ref as RefObject<HTMLElement>} aria-label={label}>
    <NativeStage width={width} height={height}>{children}</NativeStage>
  </figure>;
}
