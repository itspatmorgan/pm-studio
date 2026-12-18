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
  /** One sweep of the brush per word, left to right, in the photograph's own pixels. */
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
      'day-rain': { painted: signDayRain, blank: signDayRainBlank },
      'golden-rain': { painted: signGoldenRain, blank: signGoldenRainBlank },
      'dusk-rain': { painted: signDuskRain, blank: signDuskRainBlank },
      'night-rain': { painted: signNightRain, blank: signNightRainBlank },
    },
    depth: START_DEPTH,
    photo: signPhoto,
    level: { roof: 44, ground: 1200 },
    width: 720,
    // A line at a time, as a hand writes, the second with its flourish, then the two swallows.
    strokes: [
      { d: 'M 234 896 Q 374 892 514 896', width: 82, delay: 0.5, duration: 1.15 },
      { d: 'M 184 1030 Q 372 960 566 1030', width: 138, delay: 1.75, duration: 1.2 },
      { d: 'M 150 908 L 234 908', width: 96, delay: 3.05, duration: 0.4 },
      { d: 'M 520 910 L 610 910', width: 100, delay: 3.3, duration: 0.4 },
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
      { d: 'M 240 882 Q 441 876 642 882', width: 108, delay: 0.5, duration: 1.15 },
      { d: 'M 162 1010 Q 440 1004 716 1010', width: 160, delay: 1.75, duration: 1.2 },
      { d: 'M 98 910 L 194 910', width: 104, delay: 3.05, duration: 0.4 },
      { d: 'M 690 912 L 792 912', width: 104, delay: 3.3, duration: 0.4 },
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

/** How soft the brush is: its leading edge, and its sides, in the photograph's pixels. */
const EDGE = 80;
const SIDE = 14;
/** How the ink writes: one narrow band of the line at a time, in the photograph's pixels, each soaking in this long. */
const BAND = 24;
const SOAKS = 0.55;

/** The ways the words can be written, picked with `?title=` to compare them. */
export const WRITES = ['ink', 'fade', 'brush'] as const;
export type Writes = (typeof WRITES)[number];

/**
 * The part of the wall one sweep of the brush paints: its path's extent, as wide as the brush. Outside the words the
 * painted and blank pictures are the same, so the box shows only the words its brush passes over.
 */
function sweepBox({ d, width }: { d: string; width: number }) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  // A quadratic curve reaches halfway to its control point, not all the way.
  if (ys.length === 3) ys[1] = (ys[0]! + 2 * ys[1]! + ys[2]!) / 4;
  const left = Math.min(...xs);
  const top = Math.min(...ys) - width / 2;
  return { left, top, width: Math.max(...xs) + SIDE - left, height: Math.max(...ys) + width / 2 - top };
}

type Stroke = Wall['strokes'][number];

/** One stroke of a brush sliding across its line, uncovering the painted words under its soft leading edge. */
function BrushSweep({ stroke, painted, width, onDone }: { stroke: Stroke; painted: string; width: number; onDone?: () => void }) {
  const box = sweepBox(stroke);
  // The brush and what it uncovers are wider than the box by the soft edge, which leaves the box last.
  const reach = box.width + EDGE;
  const timing = { animationDelay: `${stroke.delay}s`, animationDuration: `${stroke.duration}s` };
  return (
    <div
      className={styles.signSweep}
      style={
        {
          left: `${(box.left / width) * 100}%`,
          top: `${(box.top / 1280) * 100}%`,
          width: `${(box.width / width) * 100}%`,
          height: `${(box.height / 1280) * 100}%`,
          '--side': `${(SIDE / box.height) * 100}%`,
        } as CSSProperties
      }
    >
      <div
        className={styles.signBrush}
        style={{ ...timing, width: `${(reach / box.width) * 100}%`, '--edge': `${(EDGE / reach) * 100}%` } as CSSProperties}
        onAnimationEnd={onDone ? event => event.target === event.currentTarget && onDone() : undefined}
      >
        <div className={styles.signHeld} style={timing}>
          <img
            src={painted}
            alt=""
            draggable={false}
            style={{
              left: `${(-box.left / reach) * 100}%`,
              top: `${(-box.top / box.height) * 100}%`,
              width: `${(width / reach) * 100}%`,
              height: `${(1280 / box.height) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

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
  /**
   * Keeps the brushed words as they are once they're done, over the blank wall, rather than putting the painted
   * picture in their place, which draws the wall again. The camera can leave on the brush's last frame that way, and
   * the picture is swapped once it has stopped.
   */
  keepsBrush?: boolean;
  /** How the words are written: soaking in along each line, each line fading in whole, or a brush sliding across. */
  writes?: Writes;
  light: SunPreset['id'];
  raining?: boolean;
  /** Its pictures are here, and the brush has started. */
  onPainting?: () => void;
  onPainted?: () => void;
}

/** A wall with words painted on its tiles. */
export function PaintedWall({ wall, paints, holds = false, keepsBrush = false, writes = 'ink', light, raining = false, onPainting, onPainted }: PaintedWallProps) {
  const look: Look = raining ? `${light}-rain` : light;
  const { as: Frame, alt, pictures, depth, level, width, strokes }: Wall = WALLS[wall];
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    paints && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: said once, as each stage starts.
  useEffect(() => {
    if (stage === 'painting') onPainting?.();
    if (stage === 'painted') onPainted?.();
  }, [stage]);

  // A new light fades in over the last ones once its pictures are here. Each light is one layer that stays where it is,
  // so nothing is drawn again as it settles, and a light picked mid-fade fades in over the one still arriving. Once a
  // layer has faded in, the ones under it go.
  const [layers, setLayers] = useState<{ look: Look; id: number }[]>([{ look, id: 0 }]);
  const over = layers.at(-1)!.look;
  const settle = (id: number) => setLayers(all => all.slice(Math.max(0, all.findIndex(layer => layer.id === id))));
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
    const soon = window.requestIdleCallback ?? ((then: () => void) => window.setTimeout(then, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const waiting = soon(() => {
      for (const other of ahead) decoded(pictures[other], depth?.[other]).catch(() => {});
    });
    return () => cancel(waiting);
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
  }, [stage, holds, blank, painted, behind]);

  const isBrushKept = stage === 'painted' && keepsBrush;
  const picture = stage === 'painted' && !isBrushKept ? 'painted' : 'blank';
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
              picture={pictures[layer.look][picture]}
              depth={depth?.[layer.look]}
              light={layer.look}
              alt={i === 0 ? alt : ''}
              width={width}
            />
          </div>
        ))}
        {/* The opening's brush is laid out in the dark, still, so the street has drawn it before the first stroke */}
        {(stage === 'painting' || isBrushKept || (stage === 'waiting' && onPainting)) && (
          <div className={`${styles.signPaint} ${stage === 'waiting' ? styles.brushWaits : ''}`} aria-hidden="true">
            {writes === 'brush'
              ? strokes.map((stroke, i) => (
                  <BrushSweep
                    key={stroke.d}
                    stroke={stroke}
                    painted={painted}
                    width={width}
                    onDone={i === strokes.length - 1 ? () => setStage('painted') : undefined}
                  />
                ))
              : strokes.flatMap((stroke, i) => {
                  const box = sweepBox(stroke);
                  // Ink soaks into the tiles across the line, a narrow band at a time, each one only fading in. A fade
                  // asks nothing of the page but to blend, so it keeps pace anywhere.
                  const bands = writes === 'fade' ? 1 : Math.max(4, Math.round(box.width / BAND));
                  return Array.from({ length: bands }, (_, b) => {
                    const left = box.left + (box.width * b) / bands;
                    const wide = box.width / bands;
                    const along = bands === 1 ? 0 : b / (bands - 1);
                    const last = i === strokes.length - 1 && b === bands - 1;
                    return (
                      <div
                        key={`${stroke.d}-${b}`}
                        className={styles.signInk}
                        style={
                          {
                            left: `${(left / width) * 100}%`,
                            top: `${(box.top / 1280) * 100}%`,
                            width: `${(wide / width) * 100}%`,
                            height: `${(box.height / 1280) * 100}%`,
                            '--side': `${(SIDE / box.height) * 100}%`,
                            animationDelay: `${stroke.delay + along * stroke.duration * (bands === 1 ? 0 : 0.8)}s`,
                            animationDuration: `${bands === 1 ? stroke.duration + 0.3 : SOAKS}s`,
                          } as CSSProperties
                        }
                        onAnimationEnd={last ? event => event.target === event.currentTarget && setStage('painted') : undefined}
                      >
                        <img
                          src={painted}
                          alt=""
                          draggable={false}
                          style={{
                            left: `${(-left / wide) * 100}%`,
                            top: `${(-box.top / box.height) * 100}%`,
                            width: `${(width / wide) * 100}%`,
                            height: `${(1280 / box.height) * 100}%`,
                          }}
                        />
                      </div>
                    );
                  });
                })}
          </div>
        )}
        {/* After dark the lamp beside the sign comes on as the street comes up, and lights the words as they're written. Over
            them, so they're lit too */}
        {depth && lightOf(over) === 'night' && (
          <span
            className={`${styles.lampOnSign} ${stage === 'waiting' ? styles.lampOff : ''}`}
            style={{ '--wall': `url(${pictures[over].blank})` } as CSSProperties}
            aria-hidden="true"
          />
        )}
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
