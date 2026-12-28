import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import endDayRain from '../hosted-media/pictures/street-end-day-rain.jpg';
import endDayRainBlank from '../hosted-media/pictures/street-end-day-rain-blank.jpg';
import startDayRainBranch from '../hosted-media/pictures/street-start-day-rain-branch.webp';
import startDayRainCity from '../hosted-media/pictures/street-start-day-rain-city.webp';
import startDayRainSky from '../hosted-media/pictures/street-start-day-rain-sky.webp';
import signDayRain from '../hosted-media/pictures/street-start-day-rain-wall.webp';
import signDayRainBlank from '../hosted-media/pictures/street-start-day-rain-wall-blank.webp';
import signWideDayRain from '../hosted-media/pictures/street-start-wide-day-rain-wall.webp';
import signWideDayRainBlank from '../hosted-media/pictures/street-start-wide-day-rain-wall-blank.webp';
import endGoldenRain from '../hosted-media/pictures/street-end-golden-rain.jpg';
import endGoldenRainBlank from '../hosted-media/pictures/street-end-golden-rain-blank.jpg';
import startGoldenRainBranch from '../hosted-media/pictures/street-start-golden-rain-branch.webp';
import startGoldenRainCity from '../hosted-media/pictures/street-start-golden-rain-city.webp';
import startGoldenRainSky from '../hosted-media/pictures/street-start-golden-rain-sky.webp';
import signGoldenRain from '../hosted-media/pictures/street-start-golden-rain-wall.webp';
import signGoldenRainBlank from '../hosted-media/pictures/street-start-golden-rain-wall-blank.webp';
import signWideGoldenRain from '../hosted-media/pictures/street-start-wide-golden-rain-wall.webp';
import signWideGoldenRainBlank from '../hosted-media/pictures/street-start-wide-golden-rain-wall-blank.webp';
import endDuskRain from '../hosted-media/pictures/street-end-dusk-rain.jpg';
import endDuskRainBlank from '../hosted-media/pictures/street-end-dusk-rain-blank.jpg';
import startDuskRainBranch from '../hosted-media/pictures/street-start-dusk-rain-branch.webp';
import startDuskRainCity from '../hosted-media/pictures/street-start-dusk-rain-city.webp';
import startDuskRainSky from '../hosted-media/pictures/street-start-dusk-rain-sky.webp';
import signDuskRain from '../hosted-media/pictures/street-start-dusk-rain-wall.webp';
import signDuskRainBlank from '../hosted-media/pictures/street-start-dusk-rain-wall-blank.webp';
import signWideDuskRain from '../hosted-media/pictures/street-start-wide-dusk-rain-wall.webp';
import signWideDuskRainBlank from '../hosted-media/pictures/street-start-wide-dusk-rain-wall-blank.webp';
import endNightRain from '../hosted-media/pictures/street-end-night-rain.jpg';
import endNightRainBlank from '../hosted-media/pictures/street-end-night-rain-blank.jpg';
import startNightRainBranch from '../hosted-media/pictures/street-start-night-rain-branch.webp';
import startNightRainCity from '../hosted-media/pictures/street-start-night-rain-city.webp';
import startNightRainSky from '../hosted-media/pictures/street-start-night-rain-sky.webp';
import signNightRain from '../hosted-media/pictures/street-start-night-rain-wall.webp';
import signNightRainBlank from '../hosted-media/pictures/street-start-night-rain-wall-blank.webp';
import signWideNightRain from '../hosted-media/pictures/street-start-wide-night-rain-wall.webp';
import signWideNightRainBlank from '../hosted-media/pictures/street-start-wide-night-rain-wall-blank.webp';
import type { SunPreset } from '../_data/eras';
import type { SignWords } from '../_lib/arrival';
import { type Level, levelStyle } from '../_lib/level';
import { whenQuiet } from '../_lib/opening';
import { BrushedWords, type Stroke } from './BrushedWords';
import styles from './StreetApp.module.css';

/** A light, dry or in the rain (hosted-media/originals/recipes/rain.py). */
export type Look = SunPreset['id'] | `${SunPreset['id']}-rain`;

const lightOf = (look: Look) => look.replace('-rain', '') as SunPreset['id'];

/** The same for both signs. Their skies are the houses' at the top. */
interface Depth {
  sky: string;
  city: string;
  /** The orange branch, close to the camera. */
  branch: string;
}

const START_DEPTH: Record<Look, Depth> = {
  day: { sky: startDaySky, city: startDayCity, branch: startDayBranch },
  golden: { sky: startGoldenSky, city: startGoldenCity, branch: startGoldenBranch },
  dusk: { sky: startDuskSky, city: startDuskCity, branch: startDuskBranch },
  night: { sky: startNightSky, city: startNightCity, branch: startNightBranch },
  'day-rain': { sky: startDayRainSky, city: startDayRainCity, branch: startDayRainBranch },
  'golden-rain': { sky: startGoldenRainSky, city: startGoldenRainCity, branch: startGoldenRainBranch },
  'dusk-rain': { sky: startDuskRainSky, city: startDuskRainCity, branch: startDuskRainBranch },
  'night-rain': { sky: startNightRainSky, city: startNightRainCity, branch: startNightRainBranch },
};

interface Wall {
  as: 'h1' | 'div';
  alt: string;
  /** The wall in each light, with its words and before them. The lookout's has its scene in it, sky and all. */
  pictures: Record<Look, { painted: string; blank: string }>;
  /** What's behind the wall and in front of it, when they're apart, so they can move as the camera does. */
  depth?: Record<Look, Depth>;
  /** The whole scene in one picture, for a postcard. */
  photo: string;
  level: Level;
  /** The photograph's width, for a height of 1280. */
  width: number;
  strokes: Stroke[];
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
      'day-rain': { painted: signDayRain, blank: signDayRainBlank },
      'golden-rain': { painted: signGoldenRain, blank: signGoldenRainBlank },
      'dusk-rain': { painted: signDuskRain, blank: signDuskRainBlank },
      'night-rain': { painted: signNightRain, blank: signNightRainBlank },
    },
    depth: START_DEPTH,
    photo: signPhoto,
    level: { roof: 44, ground: 1200 },
    width: 720,
    // A line at a time, then the two swallows. The R's feet and the second line's tall letters have their own strokes, as
    // the lines and the swallows reach past each other there.
    strokes: [
      { from: 234, to: 514, y: 892, width: 90, delay: 0.35, duration: 1 },
      { from: 252, to: 270, y: 934, width: 28, delay: 0.5, duration: 0.25 },
      { from: 292, to: 318, y: 934, width: 28, delay: 0.6, duration: 0.25 },
      { from: 236, to: 518, y: 958, width: 58, delay: 1.2, duration: 1.25 },
      { from: 184, to: 566, y: 1022, width: 156, delay: 1.2, duration: 1.25 },
      { from: 150, to: 234, y: 907, width: 110, delay: 2.35, duration: 0.45 },
      { from: 520, to: 610, y: 910, width: 116, delay: 2.5, duration: 0.45 },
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
      'day-rain': { painted: signWideDayRain, blank: signWideDayRainBlank },
      'golden-rain': { painted: signWideGoldenRain, blank: signWideGoldenRainBlank },
      'dusk-rain': { painted: signWideDuskRain, blank: signWideDuskRainBlank },
      'night-rain': { painted: signWideNightRain, blank: signWideNightRainBlank },
    },
    depth: START_DEPTH,
    photo: signPhoto,
    level: { roof: 44, ground: 1200 },
    width: 960,
    strokes: [
      { from: 240, to: 642, y: 879, width: 110, delay: 0.35, duration: 1 },
      { from: 258, to: 274, y: 934, width: 28, delay: 0.45, duration: 0.25 },
      { from: 316, to: 352, y: 934, width: 28, delay: 0.6, duration: 0.25 },
      { from: 200, to: 690, y: 955, width: 62, delay: 1.2, duration: 1.25 },
      { from: 162, to: 716, y: 1026, width: 146, delay: 1.2, duration: 1.25 },
      { from: 98, to: 194, y: 914, width: 118, delay: 2.35, duration: 0.45 },
      { from: 690, to: 792, y: 914, width: 130, delay: 2.5, duration: 0.45 },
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
      'day-rain': { painted: endDayRain, blank: endDayRainBlank },
      'golden-rain': { painted: endGoldenRain, blank: endGoldenRainBlank },
      'dusk-rain': { painted: endDuskRain, blank: endDuskRainBlank },
      'night-rain': { painted: endNightRain, blank: endNightRainBlank },
    },
    photo: endGolden,
    level: { roof: 44, ground: 1200 },
    width: 960,
    strokes: [
      { from: 205, to: 825, y: 935, width: 146, delay: 0.35, duration: 1.7 },
      { from: 205, to: 340, y: 1000, width: 64, delay: 0.35, duration: 0.5 },
      { from: 380, to: 700, y: 1028, width: 72, delay: 1.9, duration: 0.6 },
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

const sources = (pictures: { painted: string; blank: string }, depth?: Depth) => [...Object.values(pictures), ...Object.values(depth ?? {})];
/** Pictures already decoded, so a light whose pictures are all here fades in on the same frame as the street's. */
const ready = new Set<string>();
const decoded = (pictures: { painted: string; blank: string }, depth?: Depth) =>
  Promise.all(
    sources(pictures, depth).map(src =>
      Object.assign(new Image(), { src })
        .decode()
        .then(() => {
          ready.add(src);
        }),
    ),
  );

interface PaintedWallProps {
  wall: keyof typeof WALLS;
  /** Brushes the words on when the wall first comes into view. */
  paints: boolean;
  /** Keeps the brush waiting, while what the wall will look like is still being found out. */
  holds?: boolean;
  light: SunPreset['id'];
  raining?: boolean;
  /** Its pictures are here. */
  onHere?: () => void;
  /** The brush has started. */
  onPainting?: () => void;
  onPainted?: () => void;
}

/** A wall with words painted on its tiles. */
export function PaintedWall({ wall, paints, holds = false, light, raining = false, onHere, onPainting, onPainted }: PaintedWallProps) {
  const look: Look = raining ? `${light}-rain` : light;
  const { as: Frame, alt, pictures, depth, level, width, strokes }: Wall = WALLS[wall];
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    paints && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: said once.
  useEffect(() => {
    if (stage === 'painted') onPainted?.();
  }, [stage]);

  // A new light fades in over the last ones once its pictures are here. Each light is one layer that stays where it is,
  // so nothing is drawn again as it settles, and a light picked mid-fade fades in over the one still arriving. Once a
  // layer has faded in, the ones under it go.
  const [layers, setLayers] = useState<{ look: Look; id: number }[]>([{ look, id: 0 }]);
  const { look: over, id: topId } = layers.at(-1)!;
  /** The light the words are brushed on in. It keeps its blank wall and its brushwork; any light after it is painted. */
  const [brushedId, setBrushedId] = useState<number | null>(null);
  const settle = (id: number) => {
    setLayers(all => all.slice(Math.max(0, all.findIndex(layer => layer.id === id))));
    // A light that took over mid-stroke has the words already.
    if (stage === 'painting' && brushedId !== null && id > brushedId) setStage('painted');
  };
  // Before the frame is drawn when the pictures are here, so the fade starts with the houses' sky, not a few frames after.
  useLayoutEffect(() => {
    let live = true;
    const arrive = () =>
      live && setLayers(all => (all.at(-1)!.look === look ? all : [...all, { look, id: all.at(-1)!.id + 1 }]));
    if (sources(pictures[look], depth?.[look]).every(src => ready.has(src))) arrive();
    else decoded(pictures[look], depth?.[look]).then(arrive, () => {});
    return () => {
      live = false;
    };
  }, [look, pictures, depth]);

  // The other lights in this weather, and this light in the other, are fetched while the street is quiet, so a new one
  // fades in as the houses' sky changes, not once its pictures arrive.
  useEffect(() => {
    const ahead = (Object.keys(pictures) as Look[]).filter(
      other => other !== look && (other.endsWith('-rain') === raining || lightOf(other) === light),
    );
    return whenQuiet(() => {
      for (const other of ahead) decoded(pictures[other], depth?.[other]).catch(() => {});
    });
  }, [look, light, raining, pictures, depth]);
  const { painted, blank } = pictures[over];
  const behind = depth?.[over];

  useEffect(() => {
    if (stage !== 'waiting' || holds) return undefined;
    let live = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        decoded({ painted, blank }, behind).then(
          () => {
            if (!live) return;
            onHere?.();
            setBrushedId(topId);
            setStage('painting');
          },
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
  }, [stage, holds, topId, blank, painted, behind]);

  return (
    <div ref={frameRef} className={styles.housePhotoFrame}>
      <Frame className={styles.signFrame} style={levelStyle(level)}>
        {layers.map((layer, i) => (
          <div
            key={layer.id}
            className={i === 0 ? styles.settledLight : styles.newLight}
            onAnimationEnd={event => event.target === event.currentTarget && settle(layer.id)}
          >
            <Scene
              picture={pictures[layer.look][stage === 'waiting' || layer.id === brushedId ? 'blank' : 'painted']}
              depth={depth?.[layer.look]}
              light={layer.look}
              alt={i === 0 ? alt : ''}
              width={width}
            />
            {layer.id === brushedId && (
              <BrushedWords painted={pictures[layer.look].painted} strokes={strokes} width={width} onStart={onPainting} onPainted={() => setStage('painted')} />
            )}
          </div>
        ))}
      </Frame>
    </div>
  );
}

/** After the sun has gone, the sign's pillar keeps the light it had in the picture; these take it to the houses'. */
const PILLAR: Partial<Record<Look, string>> = {
  dusk: styles.pillarDusk,
  'dusk-rain': styles.pillarDuskRain,
  night: styles.pillarNight,
  'night-rain': styles.pillarNight,
};

const HAZE = { day: styles.hazeDay, golden: styles.hazeGolden, dusk: styles.hazeDusk, night: styles.hazeNight };

/** One light's picture: all of it, or the wall with the sky and city behind it and a branch in front. */
function Scene({ picture, depth, light, alt, width }: { picture: string; depth?: Depth; light: Look; alt: string; width: number }) {
  const wall = <img src={picture} alt={alt} className={styles.housePhoto} style={{ aspectRatio: `auto ${width} / 1280` }} draggable={false} />;
  if (!depth) return wall;
  return (
    <div ref={keepTime} className={styles.depth}>
      <img src={depth.sky} alt="" className={styles.farSky} draggable={false} />
      <img src={depth.city} alt="" className={styles.farCity} draggable={false} />
      <div className={`${styles.haze} ${HAZE[lightOf(light)]}`} />
      <div className={styles.nearWall} style={{ '--pillar': width === 960 ? '88.75%' : '90.6%' } as CSSProperties}>
        {wall}
        {PILLAR[light] && (
          <span className={styles.pillarMask} style={{ maskImage: `url(${picture})` }}>
            <span className={`${styles.pillarShade} ${PILLAR[light]}`} />
          </span>
        )}
      </div>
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
