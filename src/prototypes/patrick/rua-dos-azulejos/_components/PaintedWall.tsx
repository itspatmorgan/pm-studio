import { useEffect, useId, useRef, useState } from 'react';
import endDay from '../assets/street-end-day.jpg';
import endDayBlank from '../assets/street-end-day-blank.jpg';
import endDusk from '../assets/street-end-dusk.jpg';
import endDuskBlank from '../assets/street-end-dusk-blank.jpg';
import endGolden from '../assets/street-end-golden.jpg';
import endGoldenBlank from '../assets/street-end-golden-blank.jpg';
import endNight from '../assets/street-end-night.jpg';
import endNightBlank from '../assets/street-end-night-blank.jpg';
import signDay from '../assets/street-start-day.jpg';
import signDayBlank from '../assets/street-start-day-blank.jpg';
import signDusk from '../assets/street-start-dusk.jpg';
import signDuskBlank from '../assets/street-start-dusk-blank.jpg';
import signGolden from '../assets/street-start-golden.jpg';
import signGoldenBlank from '../assets/street-start-golden-blank.jpg';
import signNight from '../assets/street-start-night.jpg';
import signNightBlank from '../assets/street-start-night-blank.jpg';
import signWideDay from '../assets/street-start-wide-day.jpg';
import signWideDayBlank from '../assets/street-start-wide-day-blank.jpg';
import signWideDusk from '../assets/street-start-wide-dusk.jpg';
import signWideDuskBlank from '../assets/street-start-wide-dusk-blank.jpg';
import signWideGolden from '../assets/street-start-wide-golden.jpg';
import signWideGoldenBlank from '../assets/street-start-wide-golden-blank.jpg';
import signWideNight from '../assets/street-start-wide-night.jpg';
import signWideNightBlank from '../assets/street-start-wide-night-blank.jpg';
import type { SunPreset } from '../_data/eras';
import type { SignWords } from '../_lib/arrival';
import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

interface Wall {
  as: 'h1' | 'div';
  alt: string;
  /** The scene in each light, with its words and before them. Each has its own sky, the same as the houses' at the top. */
  pictures: Record<SunPreset['id'], { painted: string; blank: string }>;
  level: Level;
  /** The photograph's width, for a height of 1280. */
  width: number;
  /** One sweep of the brush per word, in the photograph's own pixels. */
  strokes: { d: string; width: number; delay: number; duration: number }[];
}

export const WALLS = {
  /** Before the houses start: the street's name on a low wall, as Lisbon signs its streets, with the castle behind. */
  sign: {
    as: 'h1',
    alt: 'Rua dos Azulejos, painted on a low tiled wall, with Lisbon’s castle hill behind',
    pictures: {
      day: { painted: signDay, blank: signDayBlank },
      golden: { painted: signGolden, blank: signGoldenBlank },
      dusk: { painted: signDusk, blank: signDuskBlank },
      night: { painted: signNight, blank: signNightBlank },
    },
    level: { roof: 44, ground: 1200 },
    width: 720,
    // A word at a time, the last with its flourish, then the two swallows.
    strokes: [
      { d: 'M 234 896 Q 320 893 404 896', width: 82, delay: 0.5, duration: 0.7 },
      { d: 'M 404 896 Q 455 893 514 896', width: 82, delay: 1.3, duration: 0.45 },
      { d: 'M 184 1030 Q 372 960 566 1030', width: 138, delay: 1.85, duration: 1.2 },
      { d: 'M 150 908 L 234 908', width: 96, delay: 3.25, duration: 0.35 },
      { d: 'M 520 910 L 610 910', width: 100, delay: 3.65, duration: 0.35 },
    ],
  },
  /** The same sign for a wide window, where it has the room to be longer. */
  signWide: {
    as: 'h1',
    alt: 'Rua dos Azulejos, painted on a low tiled wall, with Lisbon’s castle hill behind',
    pictures: {
      day: { painted: signWideDay, blank: signWideDayBlank },
      golden: { painted: signWideGolden, blank: signWideGoldenBlank },
      dusk: { painted: signWideDusk, blank: signWideDuskBlank },
      night: { painted: signWideNight, blank: signWideNightBlank },
    },
    level: { roof: 44, ground: 1200 },
    width: 960,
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
    pictures: {
      day: { painted: endDay, blank: endDayBlank },
      golden: { painted: endGolden, blank: endGoldenBlank },
      dusk: { painted: endDusk, blank: endDuskBlank },
      night: { painted: endNight, blank: endNightBlank },
    },
    level: { roof: 44, ground: 1200 },
    width: 960,
    strokes: [
      { d: 'M 205 945 Q 310 930 430 940', width: 160, delay: 0.5, duration: 0.7 },
      { d: 'M 432 940 Q 620 930 825 938', width: 136, delay: 1.35, duration: 1.1 },
      { d: 'M 380 1038 Q 530 1010 700 1030', width: 64, delay: 2.65, duration: 0.5 },
    ],
  },
} satisfies Record<string, Wall>;

/** Where each sign's words are, for the first shot. */
export const SIGN_WORDS = {
  sign: { x: 374 / 1280, y: 955 / 1280 },
  signWide: { x: 445 / 1280, y: 955 / 1280 },
} satisfies Record<string, SignWords>;

// A canvas, document or cover holds a view still, so there the words are already painted.
export const isEmbedded = () => document.documentElement.dataset.previewSurface === 'embed';

const decoded = (pictures: { painted: string; blank: string }) =>
  Promise.all(Object.values(pictures).map(src => Object.assign(new Image(), { src }).decode()));

interface PaintedWallProps {
  wall: keyof typeof WALLS;
  /** Brushes the words on when the wall first comes into view. */
  paints: boolean;
  light: SunPreset['id'];
  /** Its pictures are here, and the brush has started. */
  onPainting?: () => void;
  onPainted?: () => void;
}

/** A wall with words painted on its tiles. */
export function PaintedWall({ wall, paints, light, onPainting, onPainted }: PaintedWallProps) {
  const { as: Frame, alt, pictures, level, width, strokes }: Wall = WALLS[wall];
  const id = useId();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    paints && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: said once, as each stage starts.
  useEffect(() => {
    if (stage === 'painting') onPainting?.();
    if (stage === 'painted') onPainted?.();
  }, [stage]);

  // A new light fades in over the last one once its pictures are here.
  const [{ under, over }, setLights] = useState({ under: light, over: light });
  useEffect(() => {
    let live = true;
    decoded(pictures[light]).then(
      () => live && setLights(lights => (lights.over === light ? lights : { under: lights.over, over: light })),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [light, pictures]);
  const { painted, blank } = pictures[over];

  useEffect(() => {
    if (stage !== 'waiting') return undefined;
    let live = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        decoded({ painted, blank }).then(
          () => live && setStage('painting'),
          () => live && setStage('painted'),
        );
      },
      // Up close, less than half of the wall is ever in view.
      { threshold: onPainting ? 0.1 : 0.5 },
    );
    seen.observe(frameRef.current!);
    return () => {
      live = false;
      seen.disconnect();
    };
  }, [stage, blank, painted]);

  const picture = stage === 'painted' ? 'painted' : 'blank';
  return (
    <div ref={frameRef} className={styles.housePhotoFrame}>
      <Frame className={styles.signFrame} style={levelStyle(level)}>
        <img
          src={pictures[under][picture]}
          alt={alt}
          className={styles.housePhoto}
          style={{ aspectRatio: `auto ${width} / 1280` }}
          draggable={false}
        />
        {over !== under && (
          <img key={over} src={pictures[over][picture]} alt="" className={styles.newLight} draggable={false} />
        )}
        {stage === 'painting' && (
          <svg className={styles.signPaint} viewBox={`0 0 ${width} 1280`} aria-hidden="true">
            <defs>
              <filter id={`${id}-edge`} filterUnits="userSpaceOnUse" x="0" y="0" width={width} height="1280">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <mask id={`${id}-brush`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height="1280">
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
            <image href={painted} width={width} height="1280" mask={`url(#${id}-brush)`} />
          </svg>
        )}
      </Frame>
    </div>
  );
}
