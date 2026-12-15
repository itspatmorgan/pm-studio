import { useEffect, useId, useRef, useState } from 'react';
import endDay from '../hosted-media/pictures/street-end-day.jpg';
import endDayBlank from '../hosted-media/pictures/street-end-day-blank.jpg';
import endDusk from '../hosted-media/pictures/street-end-dusk.jpg';
import endDuskBlank from '../hosted-media/pictures/street-end-dusk-blank.jpg';
import endGolden from '../hosted-media/pictures/street-end-golden.jpg';
import endGoldenBlank from '../hosted-media/pictures/street-end-golden-blank.jpg';
import endNight from '../hosted-media/pictures/street-end-night.jpg';
import endNightBlank from '../hosted-media/pictures/street-end-night-blank.jpg';
import signPhoto from '../hosted-media/pictures/street-start-golden.jpg';
import startDayBranch from '../hosted-media/pictures/street-start-day-branch.webp';
import startDayCity from '../hosted-media/pictures/street-start-day-city.webp';
import startDaySky from '../hosted-media/pictures/street-start-day-sky.webp';
import signDay from '../hosted-media/pictures/street-start-day-wall.webp';
import signDayBlank from '../hosted-media/pictures/street-start-day-wall-blank.webp';
import signWideDay from '../hosted-media/pictures/street-start-wide-day-wall.webp';
import signWideDayBlank from '../hosted-media/pictures/street-start-wide-day-wall-blank.webp';
import startGoldenBranch from '../hosted-media/pictures/street-start-golden-branch.webp';
import startGoldenCity from '../hosted-media/pictures/street-start-golden-city.webp';
import startGoldenSky from '../hosted-media/pictures/street-start-golden-sky.webp';
import signGolden from '../hosted-media/pictures/street-start-golden-wall.webp';
import signGoldenBlank from '../hosted-media/pictures/street-start-golden-wall-blank.webp';
import signWideGolden from '../hosted-media/pictures/street-start-wide-golden-wall.webp';
import signWideGoldenBlank from '../hosted-media/pictures/street-start-wide-golden-wall-blank.webp';
import startDuskBranch from '../hosted-media/pictures/street-start-dusk-branch.webp';
import startDuskCity from '../hosted-media/pictures/street-start-dusk-city.webp';
import startDuskSky from '../hosted-media/pictures/street-start-dusk-sky.webp';
import signDusk from '../hosted-media/pictures/street-start-dusk-wall.webp';
import signDuskBlank from '../hosted-media/pictures/street-start-dusk-wall-blank.webp';
import signWideDusk from '../hosted-media/pictures/street-start-wide-dusk-wall.webp';
import signWideDuskBlank from '../hosted-media/pictures/street-start-wide-dusk-wall-blank.webp';
import startNightBranch from '../hosted-media/pictures/street-start-night-branch.webp';
import startNightCity from '../hosted-media/pictures/street-start-night-city.webp';
import startNightSky from '../hosted-media/pictures/street-start-night-sky.webp';
import signNight from '../hosted-media/pictures/street-start-night-wall.webp';
import signNightBlank from '../hosted-media/pictures/street-start-night-wall-blank.webp';
import signWideNight from '../hosted-media/pictures/street-start-wide-night-wall.webp';
import signWideNightBlank from '../hosted-media/pictures/street-start-wide-night-wall-blank.webp';
import type { SunPreset } from '../_data/eras';
import type { SignWords } from '../_lib/arrival';
import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

/** The same for both signs. Their skies are the houses' at the top. */
interface Depth {
  sky: string;
  city: string;
  /** The orange branch, close to the camera. */
  branch: string;
}

const START_DEPTH: Record<SunPreset['id'], Depth> = {
  day: { sky: startDaySky, city: startDayCity, branch: startDayBranch },
  golden: { sky: startGoldenSky, city: startGoldenCity, branch: startGoldenBranch },
  dusk: { sky: startDuskSky, city: startDuskCity, branch: startDuskBranch },
  night: { sky: startNightSky, city: startNightCity, branch: startNightBranch },
};

interface Wall {
  as: 'h1' | 'div';
  alt: string;
  /** The wall in each light, with its words and before them. The lookout's has its scene in it, sky and all. */
  pictures: Record<SunPreset['id'], { painted: string; blank: string }>;
  /** What's behind the wall and in front of it, when they're apart, so they can move as the camera does. */
  depth?: Record<SunPreset['id'], Depth>;
  /** The whole scene in one picture, for a postcard. */
  photo: string;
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
    depth: START_DEPTH,
    photo: signPhoto,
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
    depth: START_DEPTH,
    photo: signPhoto,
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
    photo: endGolden,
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

const decoded = (pictures: { painted: string; blank: string }, depth?: Depth) =>
  Promise.all([...Object.values(pictures), ...Object.values(depth ?? {})].map(src => Object.assign(new Image(), { src }).decode()));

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
  const { as: Frame, alt, pictures, depth, level, width, strokes }: Wall = WALLS[wall];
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
    decoded(pictures[light], depth?.[light]).then(
      () => live && setLights(lights => (lights.over === light ? lights : { under: lights.over, over: light })),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [light, pictures, depth]);
  const { painted, blank } = pictures[over];
  const behind = depth?.[over];

  useEffect(() => {
    if (stage !== 'waiting') return undefined;
    let live = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        decoded({ painted, blank }, behind).then(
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
  }, [stage, blank, painted, behind]);

  const picture = stage === 'painted' ? 'painted' : 'blank';
  return (
    <div ref={frameRef} className={styles.housePhotoFrame}>
      <Frame className={styles.signFrame} style={levelStyle(level)}>
        <Scene picture={pictures[under][picture]} depth={depth?.[under]} light={under} alt={alt} width={width} />
        {over !== under && (
          <div key={over} className={styles.newLight}>
            <Scene picture={pictures[over][picture]} depth={depth?.[over]} light={over} alt="" width={width} />
          </div>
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

const HAZE = { day: styles.hazeDay, golden: styles.hazeGolden, dusk: styles.hazeDusk, night: styles.hazeNight };

/** One light's picture: all of it, or the wall with the sky and city behind it and a branch in front. */
function Scene({ picture, depth, light, alt, width }: { picture: string; depth?: Depth; light: SunPreset['id']; alt: string; width: number }) {
  const wall = <img src={picture} alt={alt} className={styles.housePhoto} style={{ aspectRatio: `auto ${width} / 1280` }} draggable={false} />;
  if (!depth) return wall;
  return (
    <div ref={keepTime} className={styles.depth}>
      <img src={depth.sky} alt="" className={styles.farSky} draggable={false} />
      <img src={depth.city} alt="" className={styles.farCity} draggable={false} />
      <div className={`${styles.haze} ${HAZE[light]}`} />
      <div className={styles.nearWall}>{wall}</div>
      <img src={depth.branch} alt="" className={styles.nearBranch} draggable={false} />
    </div>
  );
}

/** Starts the clouds, haze and branch from the page's own start, so a new light fades in over the last one in step. */
function keepTime(scene: HTMLDivElement | null) {
  for (const animation of scene?.getAnimations({ subtree: true }) ?? []) {
    if (animation instanceof CSSAnimation) animation.startTime = 0;
  }
}
