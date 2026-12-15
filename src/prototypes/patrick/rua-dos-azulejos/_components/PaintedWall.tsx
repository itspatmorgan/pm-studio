import { useEffect, useId, useRef, useState } from 'react';
import endPainted from '../assets/street-end.jpg';
import endBlank from '../assets/street-end-blank.jpg';
import signPainted from '../assets/street-sign.jpg';
import signBlank from '../assets/street-sign-blank.jpg';
import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

export { endPainted, signPainted };

interface Wall {
  as: 'h1' | 'div';
  alt: string;
  painted: string;
  blank: string;
  level: Level;
  /** One sweep of the brush per word, in the photograph's own pixels (960 × 1280). */
  strokes: { d: string; width: number; delay: number; duration: number }[];
}

const WALLS = {
  /** The first wall on the street: its name on a tile panel, as Lisbon signs its streets. */
  sign: {
    as: 'h1',
    alt: 'Rua dos Azulejos',
    painted: signPainted,
    blank: signBlank,
    level: { roof: 42, ground: 1190 },
    // The last takes in the flourish.
    strokes: [
      { d: 'M 335 525 Q 460 505 605 520', width: 170, delay: 0.5, duration: 0.75 },
      { d: 'M 405 642 Q 480 634 565 642', width: 78, delay: 1.35, duration: 0.45 },
      { d: 'M 235 768 Q 450 758 725 766', width: 208, delay: 1.9, duration: 1.2 },
    ],
  },
  /** Where the houses stop: a lookout over the river, and "see you tomorrow", when there's a new house. */
  end: {
    as: 'div',
    alt: 'The end of the street: a lookout over Lisbon’s rooftops and the Tagus, with “Até amanhã”, see you tomorrow, painted on its tiled wall',
    painted: endPainted,
    blank: endBlank,
    level: { roof: 44, ground: 1200 },
    strokes: [
      { d: 'M 205 945 Q 310 930 430 940', width: 160, delay: 0.5, duration: 0.7 },
      { d: 'M 432 940 Q 620 930 825 938', width: 136, delay: 1.35, duration: 1.1 },
      { d: 'M 380 1038 Q 530 1010 700 1030', width: 64, delay: 2.65, duration: 0.5 },
    ],
  },
} satisfies Record<string, Wall>;

// A canvas, document or cover holds a view still, so there the words are already painted.
const isEmbedded = () => document.documentElement.dataset.previewSurface === 'embed';

/** A wall with words painted on its tiles. With `paints`, they're brushed on when it first comes into view. */
export function PaintedWall({ wall, paints }: { wall: keyof typeof WALLS; paints: boolean }) {
  const { as: Frame, alt, painted, blank, level, strokes }: Wall = WALLS[wall];
  const id = useId();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    paints && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  useEffect(() => {
    if (stage !== 'waiting') return undefined;
    let live = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        const pictures = [blank, painted].map(src => Object.assign(new Image(), { src }).decode());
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
  }, [stage, blank, painted]);

  return (
    <div ref={frameRef} className={styles.housePhotoFrame}>
      <Frame className={styles.signFrame} style={levelStyle(level)}>
        <img src={stage === 'painted' ? painted : blank} alt={alt} className={styles.housePhoto} draggable={false} />
        {stage === 'painting' && (
          <svg className={styles.signPaint} viewBox="0 0 960 1280" aria-hidden="true">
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
            <image href={painted} width="960" height="1280" mask={`url(#${id}-brush)`} />
          </svg>
        )}
      </Frame>
    </div>
  );
}
