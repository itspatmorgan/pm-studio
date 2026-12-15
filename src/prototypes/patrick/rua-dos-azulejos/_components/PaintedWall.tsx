import { useEffect, useId, useRef, useState } from 'react';
import endPainted from '../assets/street-end.jpg';
import endBlank from '../assets/street-end-blank.jpg';
import endDusk from '../assets/street-end-dusk.jpg';
import endDuskBlank from '../assets/street-end-dusk-blank.jpg';
import signPainted from '../assets/street-start.jpg';
import signBlank from '../assets/street-start-blank.jpg';
import signDusk from '../assets/street-start-dusk.jpg';
import signDuskBlank from '../assets/street-start-dusk-blank.jpg';
import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

interface Wall {
  as: 'h1' | 'div';
  alt: string;
  painted: string;
  blank: string;
  /** The same two at Blue Hour. */
  dusk: { painted: string; blank: string };
  level: Level;
  /** One sweep of the brush per word, in the photograph's own pixels (960 × 1280). */
  strokes: { d: string; width: number; delay: number; duration: number }[];
}

export const WALLS = {
  /** Before the houses start: the street's name on a low wall, as Lisbon signs its streets, with the castle behind. */
  sign: {
    as: 'h1',
    alt: 'Rua dos Azulejos, painted on a low tiled wall, with Lisbon’s castle hill behind',
    painted: signPainted,
    blank: signBlank,
    dusk: { painted: signDusk, blank: signDuskBlank },
    level: { roof: 44, ground: 1200 },
    // A word at a time, the last with its flourish, then the two swallows.
    strokes: [
      { d: 'M 240 882 Q 360 876 478 882', width: 108, delay: 0.5, duration: 0.7 },
      { d: 'M 482 882 Q 560 878 642 882', width: 108, delay: 1.3, duration: 0.45 },
      { d: 'M 162 1010 Q 440 1004 716 1010', width: 160, delay: 1.85, duration: 1.2 },
      { d: 'M 98 910 L 194 910', width: 104, delay: 3.25, duration: 0.35 },
      { d: 'M 690 912 L 792 912', width: 104, delay: 3.65, duration: 0.35 },
    ],
  },
  /** Where the houses stop: a lookout over the river, and "see you tomorrow", when there's a new house. */
  end: {
    as: 'div',
    alt: 'The end of the street: a lookout over Lisbon’s rooftops and the Tagus, with “Até amanhã”, see you tomorrow, painted on its tiled wall',
    painted: endPainted,
    blank: endBlank,
    dusk: { painted: endDusk, blank: endDuskBlank },
    level: { roof: 44, ground: 1200 },
    strokes: [
      { d: 'M 205 945 Q 310 930 430 940', width: 160, delay: 0.5, duration: 0.7 },
      { d: 'M 432 940 Q 620 930 825 938', width: 136, delay: 1.35, duration: 1.1 },
      { d: 'M 380 1038 Q 530 1010 700 1030', width: 64, delay: 2.65, duration: 0.5 },
    ],
  },
} satisfies Record<string, Wall>;

// A canvas, document or cover holds a view still, so there the words are already painted.
export const isEmbedded = () => document.documentElement.dataset.previewSurface === 'embed';

/** A wall with words painted on its tiles. With `paints`, they're brushed on when it first comes into view. */
export function PaintedWall({ wall, paints, dusk }: { wall: keyof typeof WALLS; paints: boolean; dusk: boolean }) {
  const { as: Frame, alt, painted, blank, dusk: evening, level, strokes }: Wall = WALLS[wall];
  const id = useId();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    paints && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  // Blue Hour has its own photographs, fetched the first time it comes and faded over the day's.
  const [hasEvening, setHasEvening] = useState(dusk);
  useEffect(() => {
    if (!dusk) return undefined;
    let live = true;
    const pictures = [evening.painted, evening.blank].map(src => Object.assign(new Image(), { src }).decode());
    Promise.all(pictures).then(
      () => live && setHasEvening(true),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [dusk, evening]);

  useEffect(() => {
    if (stage !== 'waiting') return undefined;
    let live = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        const pictures = (dusk ? [evening.blank, evening.painted] : [blank, painted]).map(src => Object.assign(new Image(), { src }).decode());
        Promise.all(pictures).then(
          () => live && setStage('painting'),
          () => live && setStage('painted'),
        );
      },
      { threshold: 0.5 },
    );
    seen.observe(frameRef.current!);
    return () => {
      live = false;
      seen.disconnect();
    };
  }, [stage, blank, painted, dusk, evening]);

  const isEvening = dusk && hasEvening;

  return (
    <div ref={frameRef} className={styles.housePhotoFrame}>
      <Frame className={styles.signFrame} style={levelStyle(level)}>
        <img
          src={stage === 'painted' ? painted : blank}
          alt={alt}
          className={`${styles.housePhoto} ${styles.daylight}`}
          draggable={false}
        />
        {hasEvening && (
          <img
            src={stage === 'painted' ? evening.painted : evening.blank}
            alt=""
            className={`${styles.evening} ${isEvening ? styles.eveningShown : ''}`}
            draggable={false}
          />
        )}
        {stage === 'painting' && (
          <svg className={`${styles.signPaint} ${isEvening ? '' : styles.daylight}`} viewBox="0 0 960 1280" aria-hidden="true">
            <defs>
              <filter id={`${id}-edge`} filterUnits="userSpaceOnUse" x="0" y="0" width="960" height="1280">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <mask id={`${id}-brush`} maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="1280">
                <g filter={`url(#${id}-edge)`} fill="none" stroke="#fff">
                  {strokes.map((stroke, i) => (
                    <path
                      key={stroke.d}
                      d={stroke.d}
                      strokeWidth={stroke.width}
                      pathLength={1}
                      className={styles.signStroke}
                      style={{ animationDelay: `${stroke.delay}s`, animationDuration: `${stroke.duration}s` }}
                      onAnimationEnd={i === strokes.length - 1 ? () => setStage('painted') : undefined}
                    />
                  ))}
                </g>
              </mask>
            </defs>
            <image href={isEvening ? evening.painted : painted} width="960" height="1280" mask={`url(#${id}-brush)`} />
          </svg>
        )}
      </Frame>
    </div>
  );
}
