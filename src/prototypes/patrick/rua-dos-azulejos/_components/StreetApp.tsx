import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { Icon } from '@/systems/material/components/icon';
import { IconButton } from '@/systems/material/components/icon-button';
import { LinearProgress } from '@/systems/material/components/linear-progress';
import { Scheme } from '@/systems/material/components/scheme';
import { Snackbar } from '@/systems/material/components/snackbar';
import { Tooltip, TooltipGroup } from '@/systems/material/components/tooltip';
import type { PigmentSwatch } from '../_data/azulejos';
import { ERAS, SUN_PRESETS, type SunPreset } from '../_data/eras';
import { colorName } from '../_data/colors';
import { FIRST_CHOICE, type HouseChoice, houseName } from '../_data/houseChoice';
import { EMPTY_LAYOUT, ERA_LAYOUTS, type Layout } from '../_data/layouts';
import { decodeHouse, type SharedHouse } from '../_data/houseLink';
import { guestHouses } from '../_data/guestHouses';
import { SAVED_HOUSES } from '../_data/savedHouses';
import { SEED_TILES } from '../_data/tiles';
import { closeOnSign, drift, isWideStreet, housesInShot, openingScroll, type Progress, pullBack, setPast, shotAt, shotText, sizeAt } from '../_lib/arrival';
import { type BuiltHouse, keepHouse, lightHouse, loadTileCanvas, type PaintedTile, paintTile, photographHouse, type ReliefMode } from '../_lib/houseBuilder';
import { type Level, levelStyle } from '../_lib/level';
import { StreetSound } from '../_lib/streetSound';
import { lisbonLight, lisbonNow } from '../_lib/lisbon';
import { keepOwnHouses, ownHouses, sendToStreet, tileOwnHouse, whyNotSent } from '../_lib/ownHouses';
import { drawPanorama, drawPostcard, drawPostcardParts, goldenHouse, POSTMARK_INK, type PostcardParts, type PostcardStory, standing, tilePicture } from '../_lib/postcard';
import { loadImage, tiledLayer } from '../_lib/tiledHouse';
import { drawForeground, type Foreground } from '../_lib/foreground';
import { tintCutout } from '../_lib/tinted';
import drainpipe1 from '../hosted-media/pictures/drainpipe-1.webp';
import drainpipe2 from '../hosted-media/pictures/drainpipe-2.webp';
import lantern from '../hosted-media/pictures/lantern.webp';
import { buildNormalMapFromPaintCanvas } from '../_lib/tileTextures';
import { Windows } from './Windows';
import { Puddle, RainFall } from './Rain';
import { endLightFade, fadeLight } from '../_lib/lightFade';
import { setOpening, whenQuiet } from '../_lib/opening';
import { registerShown } from '../_lib/shown';
import { useLisbonRain } from '../_lib/weather';
import { type QueuedHouse, useHouseQueue } from '../_lib/useHouseQueue';
import { HERO, WebGLFacadeEngine } from '../_lib/webglFacadeEngine';
import calcadaStrip from '../hosted-media/pictures/calcada-strip.jpg';
import street1500 from '../hosted-media/pictures/street-1500.jpg';
import street1500Windows from '../hosted-media/pictures/street-1500-windows.webp';
import street1640 from '../hosted-media/pictures/street-1640-wide.jpg';
import street1640Windows from '../hosted-media/pictures/street-1640-wide-windows.webp';
import street1700 from '../hosted-media/pictures/street-1700.jpg';
import street1700Windows from '../hosted-media/pictures/street-1700-windows.webp';
import street1755 from '../hosted-media/pictures/street-1755.jpg';
import street1755Windows from '../hosted-media/pictures/street-1755-windows.webp';
import street1880 from '../hosted-media/pictures/street-1880-narrow.jpg';
import street1880Windows from '../hosted-media/pictures/street-1880-narrow-windows.webp';
import street1895 from '../hosted-media/pictures/street-1895.jpg';
import street1895Windows from '../hosted-media/pictures/street-1895-windows.webp';
import street1960 from '../hosted-media/pictures/street-1960-ribbon.jpg';
import street1960Windows from '../hosted-media/pictures/street-1960-ribbon-windows.webp';
import streetEmpty from '../hosted-media/pictures/street-empty.jpg';
import streetEmptyWindows from '../hosted-media/pictures/street-empty-windows.webp';
import { AboutSheet } from './AboutSheet';
import { HouseMaker } from './HouseMaker';
import { type Invite, openInvite, readInvite } from '../_lib/invite';
import { MakerSheet } from './MakerSheet';
import { ShareSheet } from './ShareSheet';
import { type NavHouse, StreetNav } from './StreetNav';
import { isEmbedded, PaintedWall, SIGN_WORDS, wallReady, WALLS } from './PaintedWall';
import { PartyWall } from './PartyWall';
import { PostcardBar } from './PostcardBar';
import { RoofSky } from './RoofSky';
import { SlimSlider } from './SlimSlider';
import { TiledHouse } from './TiledHouse';
import { TourCard } from './TourCard';
import { WallSheet } from './WallSheet';
import styles from './StreetApp.module.css';

registerShown();

/** 'wall' is the first house once it's designed, by you or whoever sent its link. */
type ViewState = 'street' | 'tour' | 'inspect' | 'wall' | 'postcard' | 'share' | 'about' | 'maker' | 'studio' | 'crafting' | 'kiln' | 'building';

interface StreetBuilding {
  id: string;
  period: string;
  title: string;
  meaning: string;
  palette: PigmentSwatch[];
  accentHex: string;
  photoUrl: string;
  /** Its photo's width when it's 1280 tall, if it isn't 3:4. */
  width?: number;
  level: Level;
  layout: Layout;
  /** Its lit windows on their own, the photo's shape, for after dark. */
  windowsUrl?: string;
  isRemix: boolean;
  inspiredBy?: string;
  creatorName?: string;
  creatorUrl?: string;
  eraId?: string;
  /** Its tile on its own, for a generated house. */
  tileUrl?: string;
  reliefMode?: ReliefMode;
  /** The design, for a house you added yourself. */
  /** Designed by whoever's looking, kept in their browser; `sent` once it's gone to the street to be built. */
  own?: SharedHouse & { sent?: boolean };
}

const SUN_ICONS: Record<SunPreset['id'], string> = {
  day: 'light_mode',
  golden: 'wb_twilight',
  dusk: 'nights_stay',
  night: 'bedtime',
};

/** These icons fill the same square differently, so beside the speaker some look large, low or far away. This evens them
    by eye. */
const EVEN: Record<string, CSSProperties> = {
  light_mode: { '--scale': 0.88 } as CSSProperties,
  wb_twilight: { '--lift': '-1.25px' } as CSSProperties,
  nightlight: { '--scale': 0.92, '--shift': '1px' } as CSSProperties,
  info: { '--scale': 0.92 } as CSSProperties,
  ios_share: { '--scale': 0.88, '--lift': '-0.75px', marginLeft: -3 } as CSSProperties,
};

interface StreetAppProps {
  initialEraId?: string | null;
  /** A house from a link (_data/houseLink.ts). */
  sharedHouse?: string | null;
  /** This view's own address, for links to a house. */
  address: string;
  /** The document about how it was made. */
  howItWasMade: string;
  /** The document with the history and every source. */
  sources: string;
}

// A local studio has the maker's tools. On the live site, only someone with an invite can build.
const HAS_MODEL = import.meta.env.DEV;
const MAKER_KEY = 'rua-dos-azulejos:maker';
/** Sent designs the maker has queued or declined, so the inbox shows only what's still waiting. */
const TAKEN_KEY = 'rua-dos-azulejos:taken';
/** Low on purpose, so the street is felt more than heard, but there at night on a laptop's speakers. */
const START_VOLUME = 0.35;
/** Where every house meets the pavement, as a share of the street's height (STREET.ground in _lib/level.ts). */
const GROUND_LINE = 1190 / 1280;

/** Each photo is cropped to its own house, so `width` holds its place, for a photo 1280 tall, until it loads. */
const SEED_PHOTOS: Record<string, { photoUrl: string; windowsUrl: string; width: number; level: Level }> = {
  'hispano-moresque': { photoUrl: street1500, windowsUrl: street1500Windows, width: 892, level: { roof: 42, ground: 1190 } },
  'ponta-de-diamante-alfama': { photoUrl: street1640, windowsUrl: street1640Windows, width: 1280, level: { roof: 46, ground: 1193 } },
  'azul-e-branco': { photoUrl: street1700, windowsUrl: street1700Windows, width: 892, level: { roof: 42, ground: 1190 } },
  'pombaline-bica': { photoUrl: street1755, windowsUrl: street1755Windows, width: 901, level: { roof: 38, ground: 1238 } },
  'estampilha-camelia-lapa': { photoUrl: street1880, windowsUrl: street1880Windows, width: 720, level: { roof: 49, ground: 1213 } },
  'viuva-lamego-intendente': { photoUrl: street1895, windowsUrl: street1895Windows, width: 960, level: { roof: 28, ground: 1196 } },
  'maria-keil-modernist': { photoUrl: street1960, windowsUrl: street1960Windows, width: 960, level: { roof: 57, ground: 1227 } },
};

/** Nothing to see, in the shape of a photo that's still to come. Safari gives a picture with no source no shape, and the
 * houses without theirs stood thousands of pixels wide. */
const emptyPhoto = (width = 960) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="1280"/>`)}`;

const EMPTY_LEVEL: Level = { roof: 61, ground: 1208 };
/** Each side of the empty house's photo shows a sliver of its neighbors. */
const EMPTY_CROP = 0.0325;
/** From this width the form stands beside the house. Below it, it's a sheet that the street shrinks to sit above. */
const BESIDE_FROM = 900;
const BESIDE_WIDTH = 480;
/** Below an opened house's card, as .dockAnchor has it, and around the tile above it. */
const CARD_BOTTOM = 20;
const TILE_ROOM = 24;
/**
 * A window at least this much taller than wide is upright, as a phone is held. The street then stands as tall as a
 * whole house and a little of each neighbor fill the width, with the sky over it and the road in front for the controls.
 */
const UPRIGHT_UNDER = 0.8;
/** How large the tile is held in front of its house, when the house is all there's room for: at most these shares of it. */
const IN_FRONT = { height: 0.38, width: 0.52, room: 0.72 };

const longDate = (date: Date) => date.toLocaleDateString('en-US', { dateStyle: 'long' });

const onTheStreet = (built: BuiltHouse, creatorName: string): StreetBuilding => ({
  id: built.id,
  period: 'New',
  title: built.title,
  meaning: built.curatorNote,
  palette: built.palette,
  accentHex: '#0b57d0',
  photoUrl: built.photoUrl,
  level: built.level,
  layout: built.layout,
  windowsUrl: built.windowsUrl,
  isRemix: true,
  inspiredBy: built.inspiredBy,
  creatorName: creatorName || undefined,
  tileUrl: built.tileUrl,
  reliefMode: built.reliefMode,
});

/** A photo's width when it's 1280 tall, for each shape a house is photographed in (_functions/house.ts). */
const SHAPE_WIDTHS: Record<Layout['width'], number> = { narrow: 720, regular: 960, wide: 1280 };

const ownHouseName = ({ choice, name }: SharedHouse) => (name ? `${name}’s house` : houseName(choice));

/** A house you added, before its pictures are ready: it holds its place on the street meanwhile. */
const onYourStreet = (id: string, own: SharedHouse & { sent?: boolean }): StreetBuilding => {
  const era = ERAS.find(each => each.id === own.choice.styleIds[0])!;
  return {
    id,
    period: 'Yours',
    title: ownHouseName(own),
    meaning: era.inShort,
    palette: own.choice.colors.length ? own.choice.colors.map(hex => ({ name: colorName(hex), mineral: colorName(hex), hex })) : era.palette,
    accentHex: era.accentHex,
    photoUrl: '',
    width: Math.round(806 * (1 - EMPTY_CROP * 2)),
    level: EMPTY_LEVEL,
    layout: EMPTY_LAYOUT,
    isRemix: true,
    eraId: era.id,
    reliefMode: era.reliefStrength > 0.4 ? 'aresta' : 'majolica',
    own,
  };
};

/** The traditions in the order you come to them walking along the street: newest first, back to the 1500s. */
const TOUR = [...ERAS].reverse();
/** How long the street takes to come back to the middle when a house is closed, in ms. */
const SETTLES = 1000;
/** How quickly the street follows a house being opened: it closes about two thirds of the distance left in this many ms. */
const FOLLOWS = 96;
/** The camera's way back from the sign, in ms, and the controls coming in as it slows, so one ends in the other. The
 * second set is for when it's hurried. */
const PULL = { lasts: 3800, controlsAt: 2300, controlsTake: 1500 };
const HURRIED = { lasts: 1200, controlsAt: 500, controlsTake: 800 };
/** The branch in front of the opening, up close and at rest (.nearBranch). */
const NEAR = { from: 1.34, to: 1.08 };
/** How long after the camera has stopped the page is left alone, in ms. */
const LANDS = 1000;
/** How long a new light waits for its pictures, on a slow connection. */
const LIGHT_WAITS = 1500;

const sunClassOf = (light: SunPreset['id']) =>
  ({ day: styles.sunDay, golden: styles.sunGolden, dusk: styles.sunDusk, night: `${styles.sunDusk} ${styles.sunNight}` })[light]!;
const eased = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
/** Waits for the browser to draw a few frames. */
const nextFrames = async (count: number) => {
  for (let i = 0; i < count; i++) await new Promise(resolve => requestAnimationFrame(resolve));
};
/** How long the kiln burns, as the engine fires it (webglFacadeEngine's kilnTimer). */
const FIRES = 2850;
/** How long the finished front takes to give way to the house it became (.glLayerGivesWay). */
const GIVES_WAY = 900;
/** How long a new house has to itself, from when the tiles start to give way until its snapshot. The street is clear by 700. */
const MOMENT = 2400;
/** A design that's sent is mailed: a snapshot's soft glow, then its card rises, and is stamped and postmarked. In ms, from the
 * click. The house is swapped at the glow's height. */
const MAILING = { flash: 240, stamp: 1180, postmark: 1510 };
/** A card fades as it's put away. */
const PUTS_AWAY = 320;
/** The last few photographs' times, in seconds, so the laying is paced to the wait that's likely. */
const PHOTO_TIMES_KEY = 'rua-dos-azulejos:photo-seconds';
const expectedPhotoSeconds = () => {
  try {
    const times = (JSON.parse(localStorage.getItem(PHOTO_TIMES_KEY) ?? '[]') as number[]).filter(Number.isFinite);
    if (times.length) return times.reduce((a, b) => a + b, 0) / times.length;
  } catch {}
  return 20;
};
const notePhotoSeconds = (seconds: number) => {
  try {
    const times = (JSON.parse(localStorage.getItem(PHOTO_TIMES_KEY) ?? '[]') as number[]).filter(Number.isFinite);
    localStorage.setItem(PHOTO_TIMES_KEY, JSON.stringify([...times, seconds].slice(-5)));
  } catch {}
};

/** What you can do with a house of your own, besides what any house offers. */
function OwnActions({ onRemove }: { onRemove: () => void }) {
  return (
    <Button variant="text" onClick={onRemove}>
      Remove
    </Button>
  );
}

export function StreetApp({ initialEraId, sharedHouse, address, howItWasMade, sources }: StreetAppProps) {
  const streetRef = useRef<HTMLDivElement | null>(null);
  const emptyLotRef = useRef<HTMLDivElement | null>(null);
  const tramSvgRef = useRef<SVGSVGElement | null>(null);
  const roadRef = useRef<HTMLDivElement | null>(null);
  const shadeRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const houseRefs = useRef<Map<string, HTMLElement>>(new Map());
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<WebGLFacadeEngine | null>(null);
  const audioRef = useRef<StreetSound | null>(null);


  const streetDragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const glDragRef = useRef<{ active: boolean; startX: number; startY: number; lastX: number; lastY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  // After the sign and the empty house, newest first: each new house joins beside them, and the far end is the 1500s.
  const seedBuildings: StreetBuilding[] = useMemo(
    () => [
      ...(isEmbedded() ? [] : ownHouses().map(({ id, ...own }) => onYourStreet(id, own))),
      ...[...SAVED_HOUSES].reverse().map(saved => ({ ...onTheStreet(saved, saved.creatorName), creatorUrl: saved.creatorUrl })),
      ...[...ERAS].reverse().map(era => ({
        id: era.id,
        period: era.period,
        title: era.name,
        meaning: era.meaning,
        palette: era.palette,
        accentHex: era.accentHex,
        ...SEED_PHOTOS[era.id]!,
        layout: ERA_LAYOUTS[era.id]!,
        isRemix: false,
        eraId: era.id,
      })),
    ],
    [],
  );

  const [buildings, setBuildings] = useState<StreetBuilding[]>(seedBuildings);
  /** Your own houses are tiled here in the browser, each once it's on the street. */
  const tiledRef = useRef(new Set<string>());
  useEffect(() => {
    for (const { id, own } of buildings) {
      if (!own || tiledRef.current.has(id)) continue;
      tiledRef.current.add(id);
      tileOwnHouse(own, EMPTY_CROP).then(
        pictures => setBuildings(prev => prev.map(house => (house.id === id ? { ...house, ...pictures } : house))),
        () => tiledRef.current.delete(id),
      );
    }
  }, [buildings]);
  /** Yours, newest first, which is also their order on the street. */
  const keepOwn = (houses: StreetBuilding[]) => {
    setBuildings(houses);
    keepOwnHouses(houses.flatMap(({ id, own }) => (own ? [{ id, ...own }] : [])));
  };
  const [activeBuildingId, setActiveBuildingId] = useState<string>(
    initialEraId && ERAS.some(e => e.id === initialEraId) ? initialEraId : seedBuildings[0]!.id,
  );
  // A link to one tradition opens on its house. Otherwise the street starts at its sign, before the first house.
  const [guest] = useState(() => decodeHouse(sharedHouse ?? null));
  const [arrivingAtSign] = useState(() => !guest && !ERAS.some(e => e.id === initialEraId));
  const [place, setPlace] = useState<'sign' | 'wall' | 'house' | 'end'>(guest || arrivingAtSign ? 'wall' : 'house');
  const [windowSize, setWindowSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const sign = isWideStreet(windowSize.width, windowSize.height) ? 'signWide' : 'sign';
  // The first shot: close on the sign while it's painted, then back to the street. Any click, key or scroll hurries it.
  const [arrival, setArrival] = useState<'dark' | 'close' | 'done'>(() =>
    arrivingAtSign && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'dark' : 'done',
  );
  // The opening has the page to itself until the controls have come in.
  const [isLanding, setIsLanding] = useState(arrival !== 'done');
  useLayoutEffect(() => {
    if (arrival !== 'done') {
      setOpening(true);
      return undefined;
    }
    const id = window.setTimeout(() => {
      setIsLanding(false);
      setOpening(false);
      for (const fade of fadesRef.current) fade.cancel();
    }, LANDS);
    return () => window.clearTimeout(id);
  }, [arrival]);
  useEffect(() => () => setOpening(false), []);
  /** What the camera is doing: waiting in the dark, drifting under the brush, or on its way back to the street. */
  const shotRef = useRef<{ phase: 'dark' | 'close' | 'leaving'; since: number; from: Progress; lasts: number }>({
    phase: 'dark',
    since: 0,
    from: { at: 0, speed: 0 },
    lasts: 0,
  });
  const fadesRef = useRef<Animation[]>([]);
  // The camera is moving when it leaves, so nothing is rendered then: working out the whole page again took Safari a
  // seventh of a second, and the picture froze. The camera reads a ref, and only the controls are told, one by one.
  const leave = (pace = PULL) => {
    const root = rootRef.current;
    if (!root || shotRef.current.phase === 'leaving') return;
    shotRef.current = { phase: 'leaving', since: 0, from: cameraRef.current, lasts: pace.lasts };
    setArrival(at => (at === 'dark' ? 'close' : at)); // Nothing, unless it leaves before the first stroke.
    const controls = root.querySelectorAll(`.${styles.dockAnchor}, .${styles.emptyLotPill}, .${styles.explore}`);
    const hint = root.querySelector(`.${styles.soundHint}`);
    // They come in as one while the camera slows, are there when it stops, and hold until the page has caught up.
    fadesRef.current = [...controls].map(control =>
      control.animate({ opacity: [0, 1] }, { delay: pace.controlsAt, duration: pace.controlsTake, easing: 'cubic-bezier(0.4, 0, 0.4, 1)', fill: 'both' }),
    );
    if (hint) fadesRef.current.push(hint.animate({ opacity: 0 }, { delay: pace.controlsAt - 500, duration: 500, easing: 'ease', fill: 'forwards' }));
  };
  // The sign is the first thing anyone sees, so the houses' photos wait until it's here. Then those the opening ends on
  // come, still behind the dark. The rest wait until the camera has stopped: a photo that arrives while it moves makes the
  // browser draw the street again.
  const [isSignHere, setIsSignHere] = useState(arrival === 'done');
  const [inShot] = useState(() => housesInShot(window.innerWidth, window.innerHeight));
  const isPhotoWanted = (index: number) => !isLanding || (isSignHere && index < inShot);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  /** The street and, on an upright window, its sky and road: everything the camera moves as one. */
  const worldRef = useRef<HTMLDivElement | null>(null);
  const signRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const [viewState, setViewState] = useState<ViewState>(guest ? 'wall' : 'street');
  /** Whether a finished front is giving way to the house it became. */
  const [isGivingWay, setIsGivingWay] = useState(false);
  // The light follows the time in Lisbon until another is chosen. A still picture of the street is always golden.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  const [chosenSun, setChosenSun] = useState<SunPreset['id'] | null>(() => (isEmbedded() ? 'golden' : null));
  const lisbonSun = lisbonLight(now);
  const nextSun = chosenSun ?? lisbonSun;
  const sunLabel = SUN_PRESETS.find(s => s.id === nextSun)!.label;
  // Says what the light is doing, on arrival and whenever it's changed, and then leaves.
  // The rain follows Lisbon's too, until it's turned on or off here. A still picture of the street is always dry.
  const { rain: lisbonRain, known: isWeatherKnown } = useLisbonRain(!isEmbedded());
  // The sign is painted in the weather the street will have, and with everyone's houses on it, so nothing changes under
  // the brush. Not for long, though: the dark is all there is to see meanwhile.
  const [areGuestsKnown, setAreGuestsKnown] = useState(false);
  const [isLate, setIsLate] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setIsLate(true), 1500);
    return () => window.clearTimeout(id);
  }, []);
  const [chosenRain, setChosenRain] = useState<boolean | null>(null);
  const nextRain = chosenRain ?? lisbonRain;
  // The light and weather the street stands in. The next ones take their place all at once, when everything they need is
  // here. The controls answer right away.
  const [{ sunId, isRaining, cutouts }, setLight] = useState<{ sunId: SunPreset['id']; isRaining: boolean; cutouts: CSSProperties | null }>(() => ({
    sunId: nextSun,
    isRaining: nextRain,
    cutouts: null,
  }));
  const isLightHere = sunId === nextSun && isRaining === nextRain;
  const [lightNote, setLightNote] = useState(() => !isEmbedded());
  /** What the note says: the light, or the rain when that was the last thing changed. */
  const [noteOf, setNoteOf] = useState<'light' | 'rain'>('light');
  // biome-ignore lint/correctness/useExhaustiveDependencies: another choice gets its full time on screen.
  useEffect(() => {
    if (!lightNote || arrival !== 'done') return undefined;
    const id = window.setTimeout(() => setLightNote(false), chosenSun ? 2500 : 9000);
    return () => window.clearTimeout(id);
  }, [lightNote, chosenSun, arrival]);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(START_VOLUME);
  const [showVolume, setShowVolume] = useState(false);
  const pressedSilentRef = useRef(false);
  const [reticleVisible, setReticleVisible] = useState(false);

  // What's been chosen for the next house. It's kept when the form closes, until the house is built.
  const [choice, setChoice] = useState(FIRST_CHOICE);
  const [firstStep, setFirstStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  /** Whether anything's been chosen for the first house. Until then it stands blank. */
  const [started, setStarted] = useState(false);
  const isWorking = viewState === 'crafting' || viewState === 'kiln' || viewState === 'building';
  const isMaking = viewState === 'studio' || isWorking;
  const whose = started ? 'mine' : guest ? 'guest' : null;
  // The house is bare in the form until something's picked, however you came to it.
  const wallChoice = isWorking || started ? choice : isMaking ? null : (guest?.choice ?? null);
  const blankLabel = buildings.some(house => house.own) ? 'Design another house' : 'Design your house';
  const wallLabel =
    whose === 'mine' ? 'Your house' : whose === 'guest' ? (guest!.name ? `${guest!.name}’s house` : 'A house for you') : blankLabel;
  // The first house has its own button, so the bar's waits until you've left it. A shared house only says whose it is.
  const isBarDesignHidden = place === 'wall' && whose !== 'guest';
  const [postcard, setPostcard] = useState<{
    name: string;
    url: string | null;
    from: ViewState;
    /** A card that's just been mailed comes in its layers, to be put together in front of you. */
    parts?: PostcardParts;
    /** Its house, when it couldn't be sent: it isn't postmarked until it is. */
    unsentId?: string;
    /** It was sent on another try, so it's postmarked right away. */
    isResent?: boolean;
    leaving?: boolean;
  } | null>(null);
  /** A snapshot's flash, over where it's taken. */
  const [flash, setFlash] = useState<{ key: number; x: number } | null>(null);
  const mailRef = useRef<number[]>([]);
  const navHouses: NavHouse[] = buildings.map(house => ({
    id: house.id,
    title: house.title,
    detail: house.own ? (house.own.sent ? 'Yours, sent' : 'Yours') : house.creatorName ? `by ${house.creatorName}` : house.period,
    tileUrl: house.tileUrl ?? SEED_TILES[house.eraId!]!,
    group: house.own ? 'yours' : house.isRemix ? 'new' : 'street',
  }));
  // Read when the house arrives, not when the making starts.
  const ownerNameRef = useRef('');
  ownerNameRef.current = ownerName.trim();
  const [genError, setGenError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingPreview, setPendingPreview] = useState<Pick<PaintedTile, 'title'> | null>(null);
  const [buildProgress, setBuildProgress] = useState<number>(0);

  /** The nearest house with a photo of its own, for the model to match. */
  const builtBeside = buildings.find(house => !house.own);
  /** Whether the model can build here. A local studio can turn it off, to see the street as visitors do. */
  const [isMaker, setIsMaker] = useState(() => HAS_MODEL && localStorage.getItem(MAKER_KEY) !== 'off');
  const queue = useHouseQueue({ enabled: HAS_MODEL && !isEmbedded(), besides: () => builtBeside });
  /** Undefined until it's been read. */
  const [invite, setInvite] = useState<Invite | null>();
  /** A tile that's painted and paid for, whose house didn't come: trying the same design again starts from it. */
  const paintedRef = useRef<{ choice: HouseChoice; tile: PaintedTile } | null>(null);
  const housesLeft = invite ? invite.left + (paintedRef.current ? 1 : 0) : 0;
  /** Building is for the maker, in a local studio, and anyone with an invite. Everyone else sends their design in. */
  const canBuild = isMaker || housesLeft > 0;
  const [sending, setSending] = useState<{ isSending: boolean; error: string | null }>({ isSending: false, error: null });
  /** The house you just built or sent, whose card offers the next one. */
  const [justMade, setJustMade] = useState<string | null>(null);
  const [taken, setTaken] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(TAKEN_KEY) ?? '[]');
    } catch {
      return [];
    }
  });
  const keepTaken = (next: string[]) => {
    setTaken(next);
    try {
      localStorage.setItem(TAKEN_KEY, JSON.stringify(next));
    } catch {}
  };
  const take = (id: string) => keepTaken([...taken.filter(each => each !== id), id]);
  const giveBack = (id: string) => keepTaken(taken.filter(each => each !== id));

  const activeBuilding = useMemo(
    () => buildings.find(b => b.id === activeBuildingId) ?? buildings[0]!,
    [buildings, activeBuildingId],
  );

  /** False until the browser lets the street be heard. */
  const [soundPlaying, setSoundPlaying] = useState(false);
  // On a touch screen nothing but asking starts the sound, so the bar asks while it has the room.
  const isSoundOffered = !muted && !soundPlaying && isBarDesignHidden && window.matchMedia('(pointer: coarse)').matches;
  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = new StreetSound(START_VOLUME, setSoundPlaying);
    return audioRef.current;
  }, []);

  // Before the sound starts, so its street is built once, in this light.
  useEffect(() => {
    getAudio().setLight(sunId);
    engineRef.current?.setSunPreset(SUN_PRESETS.find(s => s.id === sunId)!);
  }, [getAudio, sunId]);
  useEffect(() => {
    getAudio().setRain(isRaining);
  }, [getAudio, isRaining]);

  // The street's sound is on unless it's been turned off. It starts with the opening and ends with the view. Where the
  // browser waits for a click, tap or key first, it starts with that. A still picture of the street is silent.
  useEffect(() => {
    const wake = (event?: Event) => {
      const audio = getAudio();
      if (audio.muted) return;
      // A tap asks for it out loud, so it's heard on a phone set to silent too. Safari only counts a tap once the finger
      // has lifted, never a swipe, so a finger waits for its click.
      if (event?.type === 'click') {
        if (!audio.playing) audio.turnOn();
      } else if ((event as PointerEvent | undefined)?.pointerType !== 'touch') audio.wake();
    };
    const events = ['pointerdown', 'pointerup', 'keydown', 'click'] as const;
    if (!isEmbedded()) wake();
    for (const event of events) window.addEventListener(event, wake);
    return () => {
      for (const event of events) window.removeEventListener(event, wake);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [getAudio]);

  /** Asks for the sound out loud, so it's heard even on a phone set to silent. Call it from a click. */
  const turnOnSound = () => {
    setMuted(false);
    getAudio().turnOn();
  };

  // A tile in hand muffles the street, and a house being made is heard: painted, fired, then laid
  useEffect(() => {
    const audio = getAudio();
    const making =
      viewState === 'crafting' ? 'painting' : viewState === 'kiln' ? 'firing' : viewState === 'building' ? 'laying' : null;
    audio.setClose(viewState === 'inspect' || making !== null);
    audio.setMaking(making);
  }, [getAudio, viewState]);

  useEffect(() => {
    getAudio().setOpen(place === 'end');
  }, [getAudio, place]);


  // Initialize transparent WebGL2 engine for floating 3D tile inspection & in-place 1020C kiln firing
  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;
    const sun = SUN_PRESETS.find(s => s.id === 'golden') ?? SUN_PRESETS[2];
    try {
      const engine = new WebGLFacadeEngine(canvas, ERAS[0].id, sun, {
        transparentBg: true,
        heroOnly: true,
      });
      engineRef.current = engine;

      const onResize = () => engine.resize();
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        engine.dispose();
        engineRef.current = null;
      };
    } catch {
      return undefined;
    }
  }, []);

  // Every tradition's photographed tile, for the 3D engine. One at a time and after the opening, which needs the phone
  // to itself. A tile opened sooner loads its own.
  useEffect(() => {
    let live = true;
    const callOff = whenQuiet(async () => {
      for (const era of ERAS) {
        const tileUrl = SEED_TILES[era.id];
        if (!tileUrl) continue;
        await new Promise(resolve => window.setTimeout(resolve, 250));
        const tile = live ? await loadTileCanvas(tileUrl).catch(() => null) : null;
        if (!live) return;
        if (tile) {
          const relief = era.reliefStrength > 0.4 ? 'aresta' : 'majolica';
          engineRef.current?.setEraPhotoTexture(era.id, tile, buildNormalMapFromPaintCanvas(tile, relief));
        }
      }
    });
    return () => {
      live = false;
      callOff();
    };
  }, []);

  // Center the first house, or the linked one, on mount
  useEffect(() => {
    const el = guest || arrivingAtSign ? emptyLotRef.current : houseRefs.current.get(activeBuildingId);
    const street = streetRef.current;
    const opening =
      arrivingAtSign && street && signRef.current && emptyLotRef.current
        ? openingScroll(signRef.current, emptyLotRef.current, street.clientWidth)
        : 0;
    // On arrival the camera ends there instead. In a window wide enough to hold the sign and the first house, the street
    // has nowhere to scroll, and scrolling the house into view would move the whole view sideways, out of the shot.
    if (arrivingAtSign && street) street.scrollTo({ left: arrival === 'done' ? opening : 0, behavior: 'instant' });
    else if (el) {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, inline: 'center', block: 'nearest' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cameraRef = useRef<Progress>({ at: 0, speed: 0 });
  /** The wires pass more slowly than the houses, by whole pixels of the screen: between two, they'd blur and sharpen. */
  const passWires = (scroll: number) => {
    const wires = tramSvgRef.current;
    const by = Math.round(((scroll * 0.12) % 360) * window.devicePixelRatio) / window.devicePixelRatio;
    if (wires) wires.style.transform = `translate3d(${-by}px, 0, 0)`;
  };
  // Holds the camera on the sign, at any window size, until it leaves. The street stays at its beginning for this shot,
  // and its world is wider than the window by as far as the camera will travel along it.
  const isArriving = arrival !== 'done';
  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const world = worldRef.current;
    const signSlot = signRef.current;
    const lot = emptyLotRef.current;
    const street = streetRef.current;
    if (!isArriving || !root || !stage || !world || !signSlot || !lot || !street) return undefined;
    const branches = [...signSlot.querySelectorAll<HTMLElement>(`.${styles.nearBranch}`)];
    let close = { x: 0, y: 0, scale: 1 };
    let along = 0;
    let at = shotRef.current.phase === 'dark' ? 1 : cameraRef.current.at;
    const place = () => {
      world.style.transform = shotText(shotAt(close, along, at));
      for (const branch of branches) branch.style.scale = String(sizeAt(NEAR.from, NEAR.to, at));
    };
    const measure = () => {
      // The street's own height, which on an upright window is less than the window's.
      const { clientWidth: width, clientHeight: tall } = root;
      const height = stage.clientHeight;
      // Tried out on the street itself, at its own width: it settles on the first house (scroll-snap), up to half a pixel
      // from where it's sent, and the camera has to end on that very pixel.
      world.style.right = '';
      street.scrollTo({ left: openingScroll(signSlot, lot, width), behavior: 'instant' });
      along = street.scrollLeft;
      close = closeOnSign(signSlot.offsetLeft, SIGN_WORDS[sign], width, height, stage.offsetTop, tall);
      world.style.right = `${-along}px`;
      street.scrollTo({ left: 0, behavior: 'instant' });
      // From where it will end, so nothing shifts as the opening lands.
      setPast(signSlot, along, width, height);
      passWires(along);
      place();
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(root);
    let next = 0;
    const release = () => {
      cancelAnimationFrame(next);
      size.disconnect();
      world.style.transform = '';
      world.style.right = '';
      for (const branch of branches) branch.style.scale = '';
    };
    // Behind the dark the street stands where it will end, so everything is drawn at the size it rests at. The browser
    // keeps that drawing while the camera moves, as long as each frame only says where it is: told of the whole move
    // ahead, as an animation, it draws all of the street again at the largest size it will reach, and again at the end.
    const step = (now: number) => {
      next = requestAnimationFrame(step);
      const shot = shotRef.current;
      if (shot.phase === 'dark') return;
      shot.since ||= now;
      const seconds = (now - shot.since) / 1000;
      if (shot.phase === 'close') {
        cameraRef.current = drift(seconds);
      } else {
        const t = Math.min(1, (seconds * 1000) / shot.lasts);
        if (t === 1) {
          release();
          world.style.setProperty('--led', `${along}px`);
          street.scrollTo({ left: along, behavior: 'instant' });
          setArrival('done');
          return;
        }
        cameraRef.current = { at: pullBack(shot.from, t, shot.lasts / 1000), speed: 0 };
      }
      at = cameraRef.current.at;
      place();
    };
    next = requestAnimationFrame(step);
    return release;
  }, [isArriving, sign]);

  /** When the first touch asked for sound, since one tap is several events. */
  const soundAskedRef = useRef<number | null>(null);
  useEffect(() => {
    if (arrival === 'done') return undefined;
    const hurry = (event?: Event) => {
      if (shotRef.current.phase === 'leaving') return;
      // Where the browser held the sound back, the first touch turns it on, and the opening plays on with it.
      if (event && event.type !== 'wheel') {
        if (soundAskedRef.current === null && !getAudio().playing) soundAskedRef.current = event.timeStamp;
        if (soundAskedRef.current !== null && event.timeStamp - soundAskedRef.current < 600) return;
      }
      leave(HURRIED);
    };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    for (const event of events) window.addEventListener(event, hurry, { passive: true });
    // Nobody waits long for a picture that isn't coming.
    const id = window.setTimeout(() => hurry(), arrival === 'dark' ? 6000 : 9000);
    return () => {
      for (const event of events) window.removeEventListener(event, hurry);
      window.clearTimeout(id);
    };
  }, [arrival, getAudio]);

  /** The house the street is keeping in place, and for how long after it's closed. */
  const followedRef = useRef<{ id: string; until: number } | null>(null);
  const scrollToBuilding = useCallback(
    (id: string) => {
      followedRef.current = null;
      setActiveBuildingId(id);
      setPlace('house');
      const el = houseRefs.current.get(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
      getAudio().haptic(5);
    },
    [getAudio],
  );

  const scrollToPlace = useCallback(
    (to: 'sign' | 'wall' | 'end') => {
      followedRef.current = null;
      setPlace(to);
      const el = { sign: signRef, wall: emptyLotRef, end: endRef }[to].current;
      el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      getAudio().haptic(5);
    },
    [getAudio],
  );

  const handleStreetScroll = () => {
    const container = streetRef.current;
    // The camera has the street until it's done, wires and all.
    if (!container || arrival !== 'done') return;
    endLightFade();

    passWires(container.scrollLeft);

    // The opening's near and far parts move by different amounts, as they would past a camera.
    // The street's height, not the scroller's, which on an upright window also holds the road in front.
    const tall = stageRef.current?.clientHeight ?? container.clientHeight;
    if (signRef.current) setPast(signRef.current, container.scrollLeft, container.clientWidth, tall);

    const house = tall * 0.75;
    if (house) getAudio().setPosition((container.scrollLeft + container.clientWidth / 2) / house);

    // On its way back to a house, the street is already at that house, whichever it passes.
    if (viewState !== 'street' || (isSettling && followedRef.current)) return;
    const center = container.scrollLeft + container.clientWidth / 2;
    let closestId = activeBuildingId;
    let minDist = Infinity;
    for (const b of buildings) {
      const el = houseRefs.current.get(b.id);
      if (!el) continue;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const d = Math.abs(elCenter - center);
      if (d < minDist) {
        minDist = d;
        closestId = b.id;
      }
    }
    const start = signRef.current;
    // A wide window can't center the sign, so the start of the street counts as being at it.
    const signIsClosest =
      !!start && (container.scrollLeft < 8 || Math.abs(start.offsetLeft + start.clientWidth / 2 - center) < minDist);
    const lot = emptyLotRef.current;
    const toLot = lot ? Math.abs(lot.offsetLeft + lot.clientWidth / 2 - center) : Infinity;
    const toSign = start ? Math.abs(start.offsetLeft + start.clientWidth / 2 - center) : Infinity;
    // Likewise for the lookout, at the other end.
    const end = endRef.current;
    const endIsClosest =
      !!end &&
      (container.scrollLeft + container.clientWidth > container.scrollWidth - 8 ||
        Math.abs(end.offsetLeft + end.clientWidth / 2 - center) < minDist);
    const next = endIsClosest
      ? 'end'
      : toLot < minDist && toLot < toSign
        ? 'wall'
        : signIsClosest
          ? 'sign'
          : 'house';
    if (next !== place) setPlace(next);
    if (closestId !== activeBuildingId) {
      setActiveBuildingId(closestId);
    }
  };

  // Pull a physical 3D ceramic tile right out of a townhouse while keeping the street recognizable behind it
  const inspectBuildingTile = useCallback(
    async (building: StreetBuilding) => {
      const engine = engineRef.current;
      const tileCanvas = building.tileUrl ? await loadTileCanvas(building.tileUrl).catch(() => null) : null;
      setReticleVisible(false);
      cancelAnimationFrame(glideRef.current);
      window.clearTimeout(homeRef.current);
      setIsSettling(false);
      setActiveBuildingId(building.id);
      setPlace('house');
      setViewState('inspect');

      if (engine) {
        if (tileCanvas) {
          const norm = buildNormalMapFromPaintCanvas(tileCanvas, building.reliefMode ?? 'majolica');
          engine.setCustomMode(tileCanvas, norm, true, false);
        } else {
          const era = ERAS.find(e => e.id === building.eraId) ?? ERAS[0];
          engine.setEra(era, false);
        }
        engine.setHeroOnly(true);
        engine.setMode('inspect');
      }
      getAudio().pullTile();
    },
    [getAudio],
  );

  /** Which stop the tour is at: each tradition as you come to it, then the lookout. */
  const [tour, setTour] = useState<number | null>(null);
  const isTouring = tour !== null;
  const glideRef = useRef(0);
  /** The next thing on the tour, waiting for the walk to end. */
  const stepRef = useRef(0);
  /** While a tile goes back into its wall. */
  const homeRef = useRef(0);
  /** True while the street comes back to the middle after a house or the form is closed. */
  const [isSettling, setIsSettling] = useState(false);
  useEffect(
    () => () => {
      cancelAnimationFrame(glideRef.current);
      window.clearTimeout(stepRef.current);
      window.clearTimeout(homeRef.current);
    },
    [],
  );

  /** Where the street stands with a house in the middle of the room that's left when `beside` of it is taken. */
  const scrollFor = (el: HTMLElement, beside: number) => {
    const street = streetRef.current!;
    const middle = el.offsetLeft + el.clientWidth / 2;
    return Math.max(0, Math.min(street.scrollWidth - street.clientWidth, middle - (street.clientWidth - beside) / 2));
  };

  /** Walks the camera to a place at a steady pace, so a long way takes longer. Says how long, in ms. */
  const walkTo = (el: HTMLElement | null | undefined, beside = 0, most = 4200): number => {
    const street = streetRef.current;
    cancelAnimationFrame(glideRef.current);
    if (!street || !el) return 0;
    const from = street.scrollLeft;
    const lasts = prefersStill() ? 0 : Math.min(most, 1000 + (Math.abs(scrollFor(el, beside) - from) / (stageRef.current?.clientHeight ?? street.clientHeight)) * 900);
    const started = performance.now();
    const step = () => {
      const t = lasts ? Math.min(1, (performance.now() - started) / lasts) : 1;
      // Asked each frame: on an upright window the street changes size as a card comes or goes.
      const to = scrollFor(el, beside);
      street.scrollTo({ left: from + (to - from) * eased(t), behavior: 'instant' });
      if (t < 1) glideRef.current = requestAnimationFrame(step);
    };
    step();
    return lasts;
  };

  /** Where the street stands in the window. It fills it, except on an upright one, where it's a band across it. */
  const streetBox = useCallback(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return { top: 0, height: window.innerHeight };
    return { top: stage.getBoundingClientRect().top - root.getBoundingClientRect().top, height: stage.clientHeight };
  }, []);

  /** The tile's place in its house's wall, `x` along the window. */
  const inWall = useCallback(
    (x: number) => {
      const { top, height } = streetBox();
      return { x, y: top + height * 0.42, size: height * 0.07 };
    },
    [streetBox],
  );

  /** Sends the tile in hand back into its house's wall. The canvas fades as it lands. */
  const putTileBack = useCallback((x: number) => {
    const engine = engineRef.current;
    engine?.setSpot(inWall(x));
    window.clearTimeout(homeRef.current);
    homeRef.current = window.setTimeout(() => {
      engine?.setHeroOnly(true);
      engine?.setMode('wall');
    }, 620);
    getAudio().returnTile();
  }, [getAudio, inWall]);

  /** Where a house's middle is on screen once the street stands at `left`. */
  const middleOf = (el: HTMLElement | null | undefined, left: number) =>
    el ? el.offsetLeft + el.clientWidth / 2 - left : (rootRef.current?.clientWidth ?? window.innerWidth) / 2;

  const goToStop = (at: number) => {
    const era = TOUR[at];
    const street = streetRef.current;
    window.clearTimeout(stepRef.current);
    setReticleVisible(false);
    followedRef.current = null;
    const isOpen = viewState === 'inspect';
    if (isOpen) putTileBack(middleOf(houseRefs.current.get(activeBuildingId), street?.scrollLeft ?? 0));
    setTour(at);
    setViewState('tour');
    // The tile's home before the walk starts.
    stepRef.current = window.setTimeout(
      () => {
        setPlace(era ? 'house' : 'end');
        const lasts = walkTo(era ? houseRefs.current.get(era.id) : endRef.current, era && isBeside ? besideWidth() : 0);
        const house = era && buildings.find(each => each.id === era.id);
        if (house) stepRef.current = window.setTimeout(() => void inspectBuildingTile(house), Math.max(0, lasts - 120));
      },
      isOpen && !prefersStill() ? 420 : 0,
    );
  };

  const endTour = useCallback(() => {
    cancelAnimationFrame(glideRef.current);
    window.clearTimeout(stepRef.current);
    setTour(null);
    setViewState('street');
  }, []);

  const returnToStreet = useCallback(() => {
    window.clearTimeout(stepRef.current);
    cancelAnimationFrame(glideRef.current);
    setTour(null);
    setViewState('street');
    if (viewState !== 'inspect') {
      engineRef.current?.setHeroOnly(true);
      engineRef.current?.setMode('wall');
      getAudio().returnTile();
      return;
    }
    const el = houseRefs.current.get(activeBuildingId);
    putTileBack(middleOf(el, el ? scrollFor(el, 0) : 0));
    // biome-ignore lint/correctness/useExhaustiveDependencies: the helpers only read refs.
  }, [activeBuildingId, getAudio, putTileBack, viewState]);
  useEffect(() => {
    if (!isSettling) return undefined;
    const id = window.setTimeout(() => setIsSettling(false), SETTLES + 100);
    return () => window.clearTimeout(id);
  }, [isSettling]);

  // Stay ON THE STREET — glide smoothly right over to the sunlit bare lime-plaster townhouse and morph the dock into the Composer!
  const openOnStreetComposer = useCallback(
    (seedEraId?: string, seedChoice?: HouseChoice) => {
      setPlace('wall');
      setReticleVisible(false);
      setGenError(null);
      setViewState('studio');
      cancelAnimationFrame(glideRef.current);
      setTour(null);
      const seeded = ERAS.some(e => e.id === seedEraId);
      // Remixing a house starts from its tradition, so the next question is the picture.
      setFirstStep(seeded ? 1 : 0);
      if (seedChoice) {
        setChoice(seedChoice);
        setStarted(true);
        setFinished(false);
      } else if (seedEraId && seeded) {
        setChoice(prev => ({ ...prev, styleIds: [seedEraId], blending: false }));
        setStarted(true);
      }
      engineRef.current?.setHeroOnly(true);
      engineRef.current?.setMode('wall');
      getAudio().haptic(5);
    },
    [getAudio],
  );

  const cycleSun = useCallback(() => {
    // Lisbon's own light, then each of the others, and back.
    const stops = [null, ...SUN_PRESETS.map(s => s.id).filter(id => id !== lisbonSun)];
    setChosenSun(stops[(stops.indexOf(chosenSun) + 1) % stops.length]!);
    setNoteOf('light');
    setLightNote(true);
    getAudio().haptic(5);
  }, [getAudio, chosenSun, lisbonSun]);

  const toggleRain = useCallback(() => {
    // Lisbon's own weather, then the other, and back.
    setChosenRain(chosen => (chosen === null ? !lisbonRain : null));
    setNoteOf('rain');
    setLightNote(true);
    getAudio().haptic(5);
  }, [getAudio, lisbonRain]);

  // In-Place Generation:
  // Synthesize tile -> float & fire the 3D tile at 1020C right over the bare plaster townhouse ->
  // Nano Banana 3 tiles the new townhouse conditioned on its neighbor -> slides seamlessly into place!
  // Smooth continuous progress curve across the 3 acts (no blinking dots!)
  useEffect(() => {
    if (viewState === 'crafting') {
      setBuildProgress(10);
      const id = window.setInterval(() => {
        setBuildProgress(p => (p < 38 ? p + 2.2 : p));
      }, 450);
      return () => window.clearInterval(id);
    }
    if (viewState === 'kiln') {
      setBuildProgress(46);
      const id = window.setInterval(() => {
        setBuildProgress(p => (p < 66 ? p + 3.2 : p));
      }, 350);
      return () => window.clearInterval(id);
    }
    if (viewState === 'building') {
      setBuildProgress(70);
      const id = window.setInterval(() => {
        // Slowing as it nears the end, as the laying does, so it never stops while the house is still coming.
        setBuildProgress(p => p + (98 - p) * 0.06);
      }, 450);
      return () => window.clearInterval(id);
    }
    setBuildProgress(0);
    return undefined;
  }, [viewState]);

  /** The laid tiles fade from in front of the street, and are taken down once they're out of sight. */
  const giveWay = () => {
    setIsGivingWay(true);
    window.setTimeout(() => {
      setIsGivingWay(false);
      engineRef.current?.clearCladding();
    }, GIVES_WAY + 100);
  };

  /** Makes a house in front of you. `paint` and `photograph` do the work, or hand back what they made before. */
  const raiseHouse = async (
    paint: () => Promise<PaintedTile>,
    photograph: (tile: PaintedTile) => Promise<StreetBuilding>,
    /** How long the photograph should take from when it starts; a real build learns it from the last few. */
    photoSeconds?: number,
  ): Promise<StreetBuilding | null> => {
    if (isWorking) return null;
    const engine = engineRef.current;
    setGenError(null);
    setSaveError(null);
    setPlace('wall');
    emptyLotRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    setViewState('crafting');
    setPendingPreview(null);
    getAudio().haptic(5);

    try {
      const tile = await paint();
      setPendingPreview(tile);

      // The tile floats and is fired in front of the blank house while the house is photographed.
      if (engine) {
        engine.setHeroOnly(true);
        engine.setCustomMode(tile.canvas, buildNormalMapFromPaintCanvas(tile.canvas, tile.reliefMode), false, false);
        engine.triggerKilnFire();
      }
      setViewState('kiln');
      const photoStarted = performance.now();
      const expected = photoSeconds ?? expectedPhotoSeconds();
      const photographed = photograph(tile).then(async raised => {
        // Its photo is here before it is, so it doesn't arrive blank.
        if (raised.photoUrl) await loadImage(raised.photoUrl).catch(() => {});
        return raised;
      });
      // It's awaited below. Until then a failure isn't an unhandled one.
      photographed.catch(() => {});
      await wait(FIRES);

      // The fired tile goes into the middle of the front, and the rest are laid out from it until the photo is here.
      engine?.startCladdingAnimation(Math.max(4, expected - FIRES / 1000));
      setViewState('building');
      const raised = await photographed;
      if (photoSeconds === undefined) notePhotoSeconds((performance.now() - photoStarted) / 1000);
      // The last tiles go in quickly, so the front is whole before it gives way to the house.
      await wait(engine?.finishCladding() ?? 0);

      // The house goes up behind the finished front, a few frames before it's seen, so the browser has laid it out
      // and drawn it already when the front gives way, rather than all at once as it does.
      moveInNextDoor(raised, () => setBuildings(prev => [raised, ...prev]));
      await nextFrames(3);
      setPendingPreview(null);
      giveWay();
      setViewState('street');
      getAudio().houseArrives();
      return raised;
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'The house couldn’t be made. Try again.');
      setFirstStep(2);
      // Whatever was laid fades where it is, as a finished front does.
      giveWay();
      setViewState('studio');
      return null;
    }
  };

  /** The house stands either way; a failed save only means it goes with the page. */
  const keep = (built: BuiltHouse, creatorName: string) =>
    // Once more if it fails, since it's paid for.
    keepHouse(built, creatorName).catch(() => wait(1500).then(() => keepHouse(built, creatorName))).catch(() =>
      setSaveError('This house couldn’t be saved, so it won’t be here next time.'),
    );

  const handleBuildOnStreet = async () => {
    const raised = await raiseHouse(
      async () => {
        if (paintedRef.current?.choice !== choice) paintedRef.current = { choice, tile: await paintTile(choice) };
        return paintedRef.current.tile;
      },
      async tile => {
        const built = await photographHouse(tile, builtBeside);
        paintedRef.current = null;
        const signedBy = ownerNameRef.current;
        void keep(built, signedBy);
        // The house is up and saved already. Its windows light when they're ready, if it's night.
        void lightHouse(built).then(
          lit => {
            setBuildings(prev => prev.map(house => (house.id === lit.id ? { ...house, windowsUrl: lit.windowsUrl } : house)));
            return keep(lit, signedBy);
          },
          () => {},
        );
        return onTheStreet(built, signedBy);
      },
    );
    if (invite) void readInvite().then(now => now && setInvite(now));
    if (!raised) return;
    setChoice(FIRST_CHOICE);
    setFinished(false);
    setStarted(false);
    setJustMade(raised.id);
    await endWithCard(raised);
  };

  /**
   * How a build ends, and a replay of one. The street clears, as it does behind a card, and the house has a moment to
   * itself, then its postcard is taken. If you've already gone to look at something else, nothing interrupts you, and
   * the card is there if you'd like one.
   */
  const endWithCard = async (raised: StreetBuilding) => {
    await wait(prefersStill() ? 600 : MOMENT);
    const card = await drawCardRef.current(raised, [raised, ...buildings.filter(each => each.id !== raised.id)]);
    const front = houseRefs.current.get(raised.id);
    if (card && front && isLookingAt(front)) {
      await snap(front);
      if (viewStateRef.current === 'street') {
        mailCard(card);
        return;
      }
    }
    setUndo({ note: 'Your house is on the street', action: 'Postcard', run: () => void openPostcardRef.current(raised) });
  };

  const viewStateRef = useRef(viewState);
  viewStateRef.current = viewState;
  /** Whether the street is at rest with this house in the middle of it. */
  const isLookingAt = (front: HTMLElement) => {
    const root = rootRef.current?.getBoundingClientRect();
    if (!root || viewStateRef.current !== 'street') return false;
    const box = front.getBoundingClientRect();
    return Math.abs(box.left + box.width / 2 - root.left - root.width / 2) < box.width / 2;
  };

  /**
   * A new house's card, drawn and decoded before its snapshot, so it rises as the glow fades, whole. It's taken beside
   * the sign's pillar, as if the blank house weren't there.
   */
  const drawCard = async (house: StreetBuilding, street: StreetBuilding[]) => {
    try {
      const [story, before] = await Promise.all([storyOf(house, street, null), standingAt(-1)]);
      const parts = await drawPostcardParts({ ...story, before });
      await Promise.all([parts.card, parts.photo, parts.stamp, parts.postmark].map(each => loadImage(each.src).catch(() => {})));
      return { name: story.title, parts };
    } catch {
      return null;
    }
  };
  const drawCardRef = useRef(drawCard);
  drawCardRef.current = drawCard;

  /** Takes a snapshot of a front: a soft glow over it, until the glow's height. */
  const snap = async (front: HTMLElement | null) => {
    getAudio().shutter();
    if (prefersStill()) return;
    const box = front?.getBoundingClientRect();
    const root = rootRef.current?.getBoundingClientRect();
    const key = Date.now();
    setFlash({ key, x: box && root ? box.left + box.width / 2 - root.left : (root?.width ?? 0) / 2 });
    window.setTimeout(() => setFlash(glow => (glow?.key === key ? null : glow)), 1200);
    await wait(MAILING.flash);
  };

  /** A new house's card rises over the street, and is stamped, and postmarked if it went. */
  const mailCard = ({ name, parts }: { name: string; parts: PostcardParts }, unsentId?: string) => {
    setUndo(null);
    setReticleVisible(false);
    setPostcard({ name, url: parts.url, from: 'street', parts, unsentId });
    setViewState('postcard');
    for (const id of mailRef.current) window.clearTimeout(id);
    mailRef.current = prefersStill()
      ? [window.setTimeout(() => getAudio().stampDown(), 200)]
      : [
          window.setTimeout(() => getAudio().stampDown(), MAILING.stamp - MAILING.flash),
          ...(unsentId ? [] : [window.setTimeout(() => getAudio().stampDown(true), MAILING.postmark - MAILING.flash)]),
        ];
  };

  /**
   * A house you just made takes the blank house's place on screen in the frame it joins the street, so it seems to stay
   * put while the blank house beside it is freed. Then the street settles on it as it does when any card closes. The
   * layout effect below reads where it should stand.
   */
  const holdRef = useRef<{ id: string; center: number } | null>(null);
  const moveInNextDoor = (house: StreetBuilding, join: () => void) => {
    const lot = emptyLotRef.current?.getBoundingClientRect();
    if (lot) holdRef.current = { id: house.id, center: lot.left + lot.width / 2 };
    join();
    setActiveBuildingId(house.id);
    setPlace('house');
    followedRef.current = { id: house.id, until: performance.now() + SETTLES };
  };
  useLayoutEffect(() => {
    const hold = holdRef.current;
    const el = hold && houseRefs.current.get(hold.id);
    const street = streetRef.current;
    if (!hold || !el || !street) return;
    holdRef.current = null;
    const box = el.getBoundingClientRect();
    // The street snaps to the nearest house, which would jump straight to this one. It snaps again once it's settled here.
    street.style.scrollSnapType = 'none';
    street.scrollTo({ left: street.scrollLeft + box.left + box.width / 2 - hold.center, behavior: 'instant' });
    window.setTimeout(() => street.style.removeProperty('scroll-snap-type'), SETTLES + 150);
  }, [buildings]);

  // Guests' houses are kept online, so they join the street a moment after it opens: behind the opening shot, or, if
  // you're already walking, without moving what you're looking at.
  const [arrivals, setArrivals] = useState<StreetBuilding[]>([]);
  useEffect(() => {
    if (isEmbedded()) return;
    void guestHouses()
      .then(houses =>
        setArrivals(
          houses.map(house => ({
            ...onTheStreet(house, house.creatorName),
            creatorUrl: house.creatorUrl,
            width: SHAPE_WIDTHS[house.layout.width],
          })),
        ),
      )
      .catch(() => {}) // The street opens without them.
      .finally(() => setAreGuestsKnown(true));
  }, []);
  useLayoutEffect(() => {
    // Never in view: before the opening, or once you've walked on from the first house. They stand right beside it, and
    // one would appear out of nowhere.
    if (!arrivals.length || (arrival !== 'dark' && (arrival !== 'done' || viewState !== 'street' || place === 'wall'))) return;
    setArrivals([]);
    const root = rootRef.current?.getBoundingClientRect();
    if (root && arrival === 'done') {
      const middle = root.left + root.width / 2;
      for (const [id, front] of houseRefs.current) {
        const box = front.getBoundingClientRect();
        if (box.left <= middle && box.right > middle) holdRef.current = { id, center: box.left + box.width / 2 };
      }
    }
    setBuildings(prev => {
      const isHere = new Set(prev.map(house => house.id));
      const isNew = (house: StreetBuilding) => house.isRemix && !house.own;
      const built = [...prev.filter(isNew), ...arrivals.filter(house => !isHere.has(house.id))];
      // Newest first, after yours: an ID says when its house was made.
      built.sort((a, b) => b.id.localeCompare(a.id));
      return [...prev.filter(house => house.own), ...built, ...prev.filter(house => !house.own && !house.isRemix)];
    });
  }, [arrivals, arrival, viewState, place]);
  // Fetched during the opening, and shown after it.
  useEffect(() => {
    if (arrival !== 'close') return;
    for (const { photoUrl } of buildings.slice(inShot)) if (photoUrl) new Image().src = photoUrl;
  }, [arrival, buildings, inShot]);

  // An invite says so once the street has opened.
  const [isInvited] = useState(() => !isEmbedded() && openInvite());
  // biome-ignore lint/correctness/useExhaustiveDependencies: read once, as the street opens.
  useEffect(() => {
    if (HAS_MODEL || isEmbedded()) return;
    void readInvite().then(now => {
      setInvite(now);
      if (now) setOwnerName(name => name || now.name);
    });
  }, []);
  const [isWelcomed, setIsWelcomed] = useState(!isInvited);
  // biome-ignore lint/correctness/useExhaustiveDependencies: said once.
  useEffect(() => {
    if (isWelcomed || arrival !== 'done' || viewState !== 'street' || invite === undefined) return;
    setIsWelcomed(true);
    setUndo({
      note: !invite
        ? 'This invite isn’t working. You can still design a house.'
        : invite.left
          ? `Welcome, ${invite.name}. You can build ${invite.left} ${invite.left === 1 ? 'house' : 'houses'}.`
          : 'You’ve built all your houses. You can still design one and send it in.',
      action: 'Design one',
      run: () => openOnStreetComposer(),
    });
  }, [isWelcomed, arrival, viewState, invite]);

  /**
   * Your design is mailed: a snapshot is taken of it where it stands, and its postcard rises, is stamped and postmarked.
   * Behind the card it moves in next door and goes to Patrick's inbox, so putting the card away leaves you looking at it.
   */
  const handleSend = async () => {
    if (sending.isSending) return;
    const own = { choice, name: ownerName.trim() };
    setSending({ isSending: true, error: null });
    // Tiled meanwhile, so its card has its tile.
    const [sent, pictures] = await Promise.all([
      sendToStreet(own).then(
        () => null,
        whyNotSent,
      ),
      tileOwnHouse(own, EMPTY_CROP).catch(() => null),
    ]);
    // Either way it moves in next door, so nothing designed is lost. One that wasn't sent can be sent from its card.
    const house = { ...onYourStreet(`own-${Date.now()}`, { ...own, sent: sent === null }), ...pictures };
    if (pictures) tiledRef.current.add(house.id);
    const street = [house, ...buildings];
    const card = await drawCard(house, street);
    // The house takes the design's place under the glow.
    await snap(emptyLotRef.current);

    engineRef.current?.setHeroOnly(true);
    engineRef.current?.setMode('wall');
    setSending({ isSending: false, error: sent });
    moveInNextDoor(house, () => keepOwn(street));
    blankSlate();
    setUndo(null);
    setJustMade(house.id);
    if (card) {
      mailCard(card, sent === null ? undefined : house.id);
      return;
    }
    setViewState('street');
    getAudio().houseArrives();
  };

  /** Sends a house that's already next door, from its card. */
  const sendOwn = async (house: StreetBuilding) => {
    if (!house.own || sending.isSending) return;
    setSending({ isSending: true, error: null });
    try {
      await sendToStreet(house.own);
      setSending({ isSending: false, error: null });
      keepOwn(buildings.map(each => (each.id === house.id ? { ...each, own: { ...house.own!, sent: true } } : each)));
      return true;
    } catch (error) {
      setSending({ isSending: false, error: whyNotSent(error) });
      return false;
    }
  };

  /** Sends a house again from its postcard, which is postmarked once it goes. */
  const sendAgain = async (house: StreetBuilding) => {
    if (!(await sendOwn(house))) return;
    setPostcard(open => open && { ...open, unsentId: undefined, isResent: true });
    // The card may have been put away meanwhile.
    if (viewStateRef.current === 'postcard') getAudio().stampDown(true);
  };

  /** What was just taken away, for a moment, in case it wasn't meant. */
  const [undo, setUndo] = useState<{ note: string; action?: string; run: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return undefined;
    const id = window.setTimeout(() => setUndo(null), 7000);
    return () => window.clearTimeout(id);
  }, [undo]);

  const blankSlate = () => {
    setStarted(false);
    setFinished(false);
    setChoice(FIRST_CHOICE);
  };

  const clearDesign = () => {
    const before = { choice, finished };
    blankSlate();
    setUndo({
      note: 'Design cleared',
      run: () => {
        setChoice(before.choice);
        setFinished(before.finished);
        setStarted(true);
      },
    });
  };

  const removeOwn = (house: StreetBuilding) => {
    const before = buildings;
    keepOwn(buildings.filter(each => each.id !== house.id));
    returnToStreet();
    setUndo({ note: 'House removed', run: () => keepOwn(before) });
  };

  /** Plays a finished house's build again, at the pace a build takes now. Nothing is sent anywhere. */
  const replayBuild = async (id: string) => {
    const again = buildings.find(b => b.id === id);
    if (!again?.tileUrl || isWorking) return;
    const { tileUrl } = again;
    const standing = buildings;
    const before = { choice, started };
    setBuildings(standing.filter(b => b.id !== id));
    // The blank house shows the tradition it started from, as it would have on the day.
    const styleIds = ERAS.filter(era => again.inspiredBy?.includes(era.name)).map(era => era.id);
    if (styleIds.length) setChoice({ ...FIRST_CHOICE, styleIds });
    const raised = await raiseHouse(
      async () => {
        const [canvas] = await Promise.all([loadTileCanvas(tileUrl), wait(4500)]);
        return {
          title: again.title,
          curatorNote: again.meaning,
          inspiredBy: again.inspiredBy ?? '',
          palette: again.palette,
          reliefMode: again.reliefMode ?? 'majolica',
          canvas,
        };
      },
      // As long as a real house's photograph takes, so the replay is paced as a build is.
      () => wait(expectedPhotoSeconds() * 1000).then(() => again),
      expectedPhotoSeconds(),
    );
    setChoice(before.choice);
    setStarted(before.started);
    // It stays where it was built, beside the blank house, so the street doesn't shift under its ending. It's back in its
    // own place the next time the street is opened.
    if (raised) await endWithCard(raised);
    else setBuildings(standing);
  };

  const keepQueued = ({ id, house, creatorName: by = '' }: QueuedHouse) => {
    if (!house) return;
    void keep(house, by);
    queue.remove(id);
    setBuildings(prev => [onTheStreet(house, by), ...prev]);
    setViewState('street');
    setPlace('house');
    setActiveBuildingId(house.id);
    getAudio().houseArrives();
    window.setTimeout(() => houseRefs.current.get(house.id)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }), 120);
  };

  // Street drag-to-stroll
  const handleStreetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Taking hold of the street ends the tour: you know where you're going.
    if (viewState === 'tour') cancelAnimationFrame(glideRef.current);
    if (viewState === 'street') followedRef.current = null;
    if ((viewState !== 'street' && viewState !== 'studio' && viewState !== 'tour') || !streetRef.current) return;
    streetDragRef.current = {
      // A finger already scrolls the street. Dragging it here too would fight that.
      active: e.pointerType === 'mouse',
      startX: e.clientX,
      scrollLeft: streetRef.current.scrollLeft,
      moved: false,
    };
  };

  const placeReticle = (e: React.PointerEvent) => {
    if (!reticleRef.current) return;
    reticleRef.current.style.left = `${e.clientX}px`;
    reticleRef.current.style.top = `${e.clientY}px`;
  };

  const handleStreetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewState === 'street') placeReticle(e);
    if (!streetDragRef.current.active || !streetRef.current) return;
    const dx = e.clientX - streetDragRef.current.startX;
    if (Math.abs(dx) > 6) {
      streetDragRef.current.moved = true;
      if (isTouring) endTour();
    }
    // Snapping would hold the street on a house until the next one is nearer, so it waits for the hand to let go.
    if (streetDragRef.current.moved) streetRef.current.style.scrollSnapType = 'none';
    streetRef.current.scrollTo({ left: streetDragRef.current.scrollLeft - dx, behavior: 'instant' });
  };

  const handleStreetPointerUp = () => {
    const street = streetRef.current;
    const wasDragged = streetDragRef.current.active && streetDragRef.current.moved;
    streetDragRef.current.active = false;
    if (!street || !wasDragged) return;
    const snapAgain = () => {
      street.removeEventListener('scrollend', snapAgain);
      window.clearTimeout(id);
      if (!streetDragRef.current.active) street.style.scrollSnapType = '';
    };
    // Not every Safari says when a scroll has ended.
    const id = window.setTimeout(snapAgain, 900);
    street.addEventListener('scrollend', snapAgain);
    if (place === 'house') scrollToBuilding(activeBuildingId);
    else scrollToPlace(place);
  };

  // 3D floating tile spin handlers
  const handleGlPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    glDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const handleGlPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!glDragRef.current.active || !engineRef.current) return;
    const dx = e.clientX - glDragRef.current.lastX;
    const dy = e.clientY - glDragRef.current.lastY;
    if (Math.hypot(e.clientX - glDragRef.current.startX, e.clientY - glDragRef.current.startY) > 6) {
      glDragRef.current.moved = true;
    }
    glDragRef.current.lastX = e.clientX;
    glDragRef.current.lastY = e.clientY;
    engineRef.current.orbitBy(dx, dy);
  };

  const handleGlPointerUp = () => {
    const wasClick = glDragRef.current.active && !glDragRef.current.moved;
    glDragRef.current.active = false;
    if (wasClick && viewState === 'inspect' && !isTouring) {
      returnToStreet();
    }
  };

  /** What stands at a place on the street, for a postcard: 0 is the first house, -1 the sign, and past the last the lookout. */
  /** `lot` is the design on the blank house, if it has one. */
  const standingAt = async (at: number, street = buildings, lot = wallChoice) => {
    if (at < 0) return standing(await loadImage(WALLS.sign.photo), WALLS.sign.level);
    if (at === 0) {
      const [photo, tiled] = await Promise.all([loadImage(streetEmpty), lot && tiledLayer(lot)]);
      return goldenHouse(photo, EMPTY_LEVEL, { tiles: tiled?.layer, crop: EMPTY_CROP });
    }
    const house = street[at - 1];
    if (!house) return standing(await loadImage(WALLS.end.photo), WALLS.end.level);
    if (house.own && !house.photoUrl) return goldenHouse(await loadImage(streetEmpty), EMPTY_LEVEL, { crop: EMPTY_CROP });
    return goldenHouse(await loadImage(house.photoUrl), house.level);
  };

  const framed = async (at: number, street = buildings, lot = wallChoice) => {
    const [before, house, after] = await Promise.all([at - 1, at, at + 1].map(each => standingAt(each, street, lot)));
    return { before: before!, house: house!, after: after! };
  };

  const drawStreet = async () =>
    drawPanorama(await Promise.all(Array.from({ length: buildings.length + 3 }, (_, i) => standingAt(i - 1))));

  /** A house's card. It can be one that isn't on the street yet, with the street as it will be: `lot` is what the blank house will show. */
  const storyOf = async (house = activeBuilding, street = buildings, lot = wallChoice): Promise<PostcardStory> => {
    if (viewState === 'wall' && wallChoice && house === activeBuilding) {
      const name = whose === 'mine' ? ownerName.trim() : (guest?.name ?? '');
      const [frame, { tile }] = await Promise.all([framed(0), tiledLayer(wallChoice)]);
      const design = houseName(wallChoice);
      return {
        ...frame,
        title: name ? `${name}’s house` : design,
        line: name ? design : `Designed ${longDate(new Date())}`,
        about: ERAS.find(era => era.id === wallChoice.styleIds[0])!.inShort,
        tile,
      };
    }
    const { title, period, isRemix, inspiredBy, creatorName: by, id, tileUrl, own } = house;
    if (own) {
      return {
        ...(await framed(street.findIndex(each => each.id === house.id) + 1, street, lot)),
        title,
        line: own.name ? houseName(own.choice) : `Designed ${longDate(new Date(Number(id.slice('own-'.length))))}`,
        about: house.meaning,
        tile: await tilePicture(tileUrl!),
      };
    }
    return {
      ...(await framed(street.findIndex(each => each.id === house.id) + 1, street, lot)),
      title,
      line: isRemix ? `${longDate(new Date(Number(id.slice('house-'.length))))}${by ? `, design by ${by}` : ''}` : period,
      about: isRemix ? `A new tile for the street, inspired by ${inspiredBy}.` : ERAS.find(era => era.id === id)!.inShort,
      tile: await tilePicture(tileUrl ?? SEED_TILES[id]!),
    };
  };

  const openPostcardRef = useRef(async (_house?: StreetBuilding) => {});
  /** Opens a house's card: the one open or in view, unless another is named. */
  const openPostcard = async (house?: StreetBuilding) => {
    const from = viewState;
    getAudio().haptic(5);
    setReticleVisible(false);
    setPostcard({ name: '', url: null, from });
    setViewState('postcard');
    const story = await storyOf(house);
    const url = await drawPostcard(story);
    setPostcard(open => open && { ...open, name: story.title, url });
  };

  openPostcardRef.current = openPostcard;

  // Back to the street in one step, wherever the postcard was opened from. A house's card stays open behind it.
  // It fades as it goes, and the street behind it clears, settled on the house.
  const closePostcard = useCallback(() => {
    if (!postcard || postcard.leaving) return;
    for (const id of mailRef.current) window.clearTimeout(id);
    if (postcard.from === 'street') setViewState('street');
    else if (postcard.from === 'inspect') setViewState('inspect');
    else returnToStreet();
    setPostcard(open => open && { ...open, leaving: true });
    window.setTimeout(() => setPostcard(open => (open?.leaving ? null : open)), PUTS_AWAY);
  }, [postcard, returnToStreet]);

  // Share and About open above the bar. Closing puts focus back on the button that opened it.
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const aboutButtonRef = useRef<HTMLButtonElement>(null);
  const barPanelRef = useRef<HTMLDivElement>(null);
  const closeBarPanel = () => {
    const opener = viewState === 'share' ? shareButtonRef.current : viewState === 'about' ? aboutButtonRef.current : null;
    setViewState('street');
    opener?.focus({ preventScroll: true });
  };
  const toggleBarPanel = (panel: 'share' | 'about') => {
    setReticleVisible(false);
    setViewState(viewState === panel ? 'street' : panel);
  };

  // As with a stack's tray, a tap anywhere else only puts it away, and presses nothing underneath.
  useEffect(() => {
    if (viewState !== 'share' && viewState !== 'about') return undefined;
    const opener = viewState === 'share' ? shareButtonRef.current : aboutButtonRef.current;
    const away = (event: PointerEvent) => {
      const target = event.target as Node;
      if (barPanelRef.current?.contains(target) || opener?.contains(target)) return;
      event.preventDefault();
      event.stopPropagation();
      const swallow = (click: Event) => {
        click.preventDefault();
        click.stopPropagation();
      };
      document.addEventListener('click', swallow, { capture: true, once: true });
      // A tap that never becomes a click (a scroll, a drag) mustn't swallow the next one.
      window.setTimeout(() => document.removeEventListener('click', swallow, { capture: true }), 600);
      setViewState('street');
    };
    document.addEventListener('pointerdown', away, { capture: true });
    return () => document.removeEventListener('pointerdown', away, { capture: true });
  }, [viewState]);

  // Opening one moves focus to it, and it's never taller than the room above the bar: past that, it scrolls.
  useLayoutEffect(() => {
    const panel = barPanelRef.current;
    if (!panel) return undefined;
    panel.focus({ preventScroll: true });
    const fit = () => {
      const bar = panel.parentElement?.getBoundingClientRect();
      if (bar) panel.style.maxHeight = `${Math.max(160, bar.top - 22)}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [viewState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // It's put something away, so a page this is open in isn't to close too.
      if (e.key === 'Escape' && viewState !== 'street') e.preventDefault();
      if (e.key === 'Escape' && viewState === 'postcard') {
        closePostcard();
      } else if (e.key === 'Escape' && (viewState === 'inspect' || viewState === 'studio' || viewState === 'wall')) {
        returnToStreet();
      } else if (e.key === 'Escape' && viewState === 'tour') {
        endTour();
      } else if (tour !== null && (viewState === 'tour' || viewState === 'inspect') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const at = tour + (e.key === 'ArrowRight' ? 1 : -1);
        if (at >= 0 && at <= TOUR.length) goToStop(at);
      } else if (e.key === 'Escape' && (viewState === 'share' || viewState === 'about')) {
        closeBarPanel();
      } else if (e.key === 'Escape' && viewState === 'maker') {
        setViewState('street');
      } else if (viewState === 'street' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const stops = ['sign', 'wall', ...buildings.map(b => b.id), 'end'];
        const next = stops[stops.indexOf(place === 'house' ? activeBuildingId : place) + (e.key === 'ArrowRight' ? 1 : -1)];
        if (next === 'sign' || next === 'wall' || next === 'end') scrollToPlace(next);
        else if (next) scrollToBuilding(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // biome-ignore lint/correctness/useExhaustiveDependencies: goToStop changes every render, and only `tour` matters to it.
  }, [activeBuildingId, buildings, closePostcard, endTour, place, returnToStreet, scrollToBuilding, scrollToPlace, tour, viewState]);

  const openWall = () => {
    setReticleVisible(false);
    setPlace('wall');
    setViewState('wall');
    getAudio().haptic(5);
  };

  // The first house, however far along it is.
  const openFirstHouse = () => {
    if (finished || whose === 'guest') openWall();
    else openOnStreetComposer();
  };

  // While the first house is being designed it stays in the middle of what the form leaves free, and the street
  // follows as that changes size.
  const isDesigning = viewState === 'studio' || viewState === 'wall';
  const [sheetHeight, setSheetHeight] = useState(0);
  const sheetRef = useCallback((sheet: HTMLDivElement | null) => {
    if (!sheet) return undefined;
    const size = new ResizeObserver(() => setSheetHeight(sheet.offsetHeight));
    size.observe(sheet);
    return () => size.disconnect();
  }, []);

  // With room for both, an opened house stays in view with its tile and its card beside it.
  const isBeside = windowSize.width >= BESIDE_FROM;
  const isUpright = !isBeside && windowSize.width / windowSize.height < UPRIGHT_UNDER;
  const [foreground, setForeground] = useState<Foreground | null>(null);

  // How long the street is, for the road in front of it, which isn't one of its houses.
  useLayoutEffect(() => {
    const street = streetRef.current;
    const road = roadRef.current;
    const end = endRef.current;
    if (!street || !road || !end) return undefined;
    const measure = () => road.style.setProperty('width', `${end.offsetLeft + end.offsetWidth}px`);
    measure();
    const size = new ResizeObserver(measure);
    size.observe(street);
    // Any house that changes width moves the end.
    for (const slot of street.children) if (slot !== road) size.observe(slot);
    return () => size.disconnect();
  }, [buildings.length]);

  // The drainpipes and lamps in a light's color (_lib/tinted.ts), from the color the street's styles give it. Each is
  // drawn once: reading a color makes the page work out its styles again.
  const cutoutCache = useRef(new Map<string, Promise<CSSProperties>>());
  const cutoutsIn = useCallback((light: SunPreset['id'], raining: boolean) => {
    const key = `${light}-${raining}`;
    let style = cutoutCache.current.get(key);
    if (!style) {
      const probe = document.createElement('div');
      const lit = probe.appendChild(document.createElement('div'));
      probe.className = raining ? styles.raining! : '';
      probe.hidden = true;
      lit.className = sunClassOf(light);
      rootRef.current?.parentElement?.appendChild(probe);
      const read = getComputedStyle(lit);
      const [tint, metal] = ['--tint', '--metal'].map(name => read.getPropertyValue(name).trim()) as [string, string];
      probe.remove();
      style = Promise.all([tintCutout(drainpipe1, tint, metal, 1600), tintCutout(drainpipe2, tint, metal, 1600), tintCutout(lantern, tint, metal, 320)]).then(
        ([pipe1, pipe2, lamp]) => ({ '--pipe-1': `url(${pipe1})`, '--pipe-2': `url(${pipe2})`, '--lantern-cut': `url(${lamp})` }) as CSSProperties,
        () => ({}),
      );
      cutoutCache.current.set(key, style);
    }
    return style;
  }, []);
  // The other lights' are drawn ahead, in this weather.
  useEffect(() => {
    if (isEmbedded()) return undefined;
    return whenQuiet(() => {
      for (const { id } of SUN_PRESETS) void cutoutsIn(id, isRaining);
    });
  }, [cutoutsIn, isRaining]);

  // Brings the next light in. Behind the dark it's just there, the opening keeps the one it started in until it's over,
  // and after that one fades into the next, once its pictures are here.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the houses in view are read as it changes, not a reason to.
  useEffect(() => {
    if ((isLightHere && cutouts) || arrival === 'close' || (arrival === 'done' && isLanding)) return undefined;
    let live = true;
    const loaded = (url?: string) => (url ? Object.assign(new Image(), { src: url }).decode().catch(() => {}) : undefined);
    const pictures = () => {
      const isInView = (el?: HTMLElement | null) => {
        const box = el?.getBoundingClientRect();
        return !!box && box.right > 0 && box.left < window.innerWidth;
      };
      const houses = buildings.filter(({ id }) => isInView(houseRefs.current.get(id)));
      return Promise.all([
        isInView(signRef.current) && wallReady(sign, nextSun, nextRain).catch(() => {}),
        isInView(endRef.current) && wallReady('end', nextSun, nextRain).catch(() => {}),
        ...(nextSun === 'night' ? [streetEmptyWindows, ...houses.map(house => house.windowsUrl)].map(loaded) : []),
      ]);
    };
    void (async () => {
      const isFade = !isLightHere && arrival === 'done';
      const [style] = await Promise.all([
        cutoutsIn(nextSun, nextRain),
        isFade && Promise.race([pictures(), new Promise(done => window.setTimeout(done, LIGHT_WAITS))]),
      ]);
      const change = () => setLight({ sunId: nextSun, isRaining: nextRain, cutouts: style });
      if (!live) return;
      if (isFade && rootRef.current) await fadeLight(rootRef.current, () => live, change);
      else change();
    })();
    return () => {
      live = false;
    };
  }, [isLightHere, cutouts, nextSun, nextRain, arrival, isLanding, sign, cutoutsIn]);
  useEffect(() => {
    if (foreground) return undefined;
    let live = true;
    loadImage(calcadaStrip).then(
      strip => live && setForeground(drawForeground(strip)),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [foreground]);
  const unsentHouse = postcard?.unsentId ? buildings.find(house => house.id === postcard.unsentId) : undefined;
  const isHouseOpen = viewState === 'inspect' || (viewState === 'postcard' && postcard?.from === 'inspect');
  const follows = isDesigning ? 'wall' : isHouseOpen && (isBeside || isUpright) ? activeBuildingId : null;
  // Set as it renders, so the street never has a frame in which it snaps before it has come back: the house stands to one
  // side of the middle then, and in a short window its neighbor is the nearer one.
  const [lastFollows, setLastFollows] = useState(follows);
  if (follows !== lastFollows) {
    setLastFollows(follows);
    setIsSettling(follows === null);
  }

  /** How much of the window an opened house leaves for its tile and card. */
  const besideWidth = () => Math.max(BESIDE_WIDTH, (streetRef.current?.clientWidth ?? window.innerWidth) * 0.44);

  const isTilePlacedRef = useRef(false);
  /** Puts the tile in the middle of the room above its card, as large as fits. It starts from `from`, or in place. */
  const placeTile = (left: number, width: number, from: number | null, still: boolean) => {
    const height = rootRef.current?.clientHeight ?? window.innerHeight;
    const room = height - CARD_BOTTOM - sheetHeight - TILE_ROOM * 2;
    const spot = {
      x: left + width / 2,
      y: TILE_ROOM + room / 2,
      size: Math.max(80, Math.min(room, width - TILE_ROOM * 2, height * HERO.size)),
    };
    if (!isTilePlacedRef.current) engineRef.current?.setSpot({ ...spot, x: from ?? spot.x }, true);
    engineRef.current?.setSpot(spot, still);
    isTilePlacedRef.current = true;
  };

  /**
   * Holds the tile in front of the house it came from, out of its wall, where the house is all there's room for. The
   * card covers the foot of the house, so the tile stands in the middle of what's left of it.
   */
  const placeTileInFront = (middle: number, houseWidth: number, still: boolean) => {
    const { top, height } = streetBox();
    const rootHeight = rootRef.current?.clientHeight ?? window.innerHeight;
    const bottom = Math.min(top + height, rootHeight - CARD_BOTTOM - sheetHeight);
    const room = bottom - Math.max(0, top) - TILE_ROOM * 2;
    const spot = {
      x: middle,
      y: (Math.max(0, top) + bottom) / 2,
      size: Math.max(80, Math.min(houseWidth * IN_FRONT.width, room * IN_FRONT.room, height * IN_FRONT.height)),
    };
    if (!isTilePlacedRef.current) engineRef.current?.setSpot(inWall(middle), true);
    engineRef.current?.setSpot(spot, still);
    isTilePlacedRef.current = true;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new sheet height or window moves the house, so it's followed again.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (follows) followedRef.current = { id: follows, until: Infinity };
    else if (followedRef.current?.until === Infinity) followedRef.current.until = performance.now() + SETTLES;
    const followed = followedRef.current;
    const isTile = follows !== null && follows !== 'wall';
    if (!isHouseOpen) isTilePlacedRef.current = false;
    if (viewState === 'crafting') engineRef.current?.setSpot(null);
    if (viewState === 'inspect' && !isBeside && !isUpright) placeTile(0, rootRef.current?.clientWidth ?? window.innerWidth, null, still);
    // The street still settles for a moment after the form or the card goes.
    if (!followed || performance.now() > followed.until) {
      followedRef.current = null;
      return undefined;
    }
    const started = performance.now();
    const from = streetRef.current?.scrollLeft ?? 0;
    // Where the street is, kept exactly: the browser rounds scrollLeft to whole pixels, so a step of less than one read
    // back from it would stall short of the house and land with a jump at the end.
    let at = from;
    let last = started;
    let frame = 0;
    const follow = () => {
      // Someone took hold of the street, or the tour moved on.
      if (followedRef.current !== followed) return;
      const root = rootRef.current;
      const container = streetRef.current;
      const el = followed.id === 'wall' ? emptyLotRef.current : houseRefs.current.get(followed.id);
      if (!root || !container || !el) return;
      const width = container.clientWidth;
      const middle = el.offsetLeft + el.clientWidth / 2;
      const wanted = !follows || !isBeside ? 0 : isTile ? besideWidth() : BESIDE_WIDTH;
      const target = Math.max(0, Math.min(container.scrollWidth - width, middle - (width - wanted) / 2));
      // However few frames a slow computer draws, it ends on the house.
      const now = performance.now();
      const t = (now - started) / (follows ? 900 : SETTLES);
      const isLast = t >= 1;
      // Opening keeps up with a card that's still finding its size, closing a share of the distance each frame by how
      // long the frame took (by the end, too little to see). Coming back sets off gently and lands gently.
      const left =
        still || isLast
          ? target
          : follows
            ? at + (target - at) * (1 - Math.exp(-(now - last) / FOLLOWS))
            : from + (target - from) * eased(t);
      at = left;
      last = now;

      if (isTile && !isBeside) {
        if (viewState === 'inspect') placeTileInFront(middle - left, el.clientWidth, still);
      } else if (isTile) {
        // Near the end of the street the house can't come all the way over, so the tile has what's left beside it.
        const free = width - (middle + el.clientWidth / 2 - target);
        const beside = Math.max(BESIDE_WIDTH, Math.min(wanted, free));
        root.style.setProperty('--beside', `${beside}px`);
        // The tile comes out of the house. A postcard covers it, and has a card of another height.
        if (viewState === 'inspect') placeTile(width - beside, beside, middle - container.scrollLeft, still);
      }
      container.scrollTo({ left: Math.abs(target - left) < 0.5 ? target : left, behavior: 'instant' });
      // On the shade alone: set on the root every frame, they'd have the whole page's styles worked out again.
      const shade = shadeRef.current;
      shade?.style.setProperty('--house-left', `${el.offsetLeft - container.scrollLeft}px`);
      shade?.style.setProperty('--house-right', `${el.offsetLeft + el.clientWidth - container.scrollLeft}px`);
      if (!isLast) frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [follows, sheetHeight, windowSize, viewState, isUpright]);

  const sunClass = sunClassOf(sunId);

  const isNight = sunId === 'night' && isSignHere;

  const isInspectOrKiln = viewState === 'inspect' || viewState === 'postcard' || viewState === 'kiln' || viewState === 'building';

  // The tile's canvas draws only while it's on screen, and until a tile put back has landed and faded
  // (putTileBack, .glLayerHidden). Drawing behind the street would take a phone's GPU from it as it scrolls.
  const isTileDrawn = (isInspectOrKiln && viewState !== 'postcard') || viewState === 'crafting';
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return undefined;
    if (isTileDrawn) {
      engine.setRunning(true);
      return undefined;
    }
    const id = window.setTimeout(() => engine.setRunning(false), 1400);
    return () => window.clearTimeout(id);
  }, [isTileDrawn]);
  const isBesideHouse = viewState === 'inspect' && isBeside;
  /** The house stays in view, sharp and lit, while its tile is out: beside it, or in front of it on an upright window. */
  const isHouseKept = viewState === 'inspect' && (isBeside || isUpright);
  const isStreetAway = isInspectOrKiln && !isHouseKept;
  const isDockExpanded = viewState === 'inspect' || viewState === 'wall' || viewState === 'studio' || viewState === 'maker' || viewState === 'tour';
  // Share and About open above the bar, as a stack's tray does, and the bar stays.
  const barPanel = viewState === 'share' || viewState === 'about' ? viewState : null;

  const workingOn =
    viewState === 'crafting'
      ? '1 of 3 · Painting your tile'
      : viewState === 'kiln'
        ? '2 of 3 · Firing in the kiln'
        : '3 of 3 · Laying tiles onto the facade';

  /** From the first house, the way on to the others. A phone has room for it only on the house itself. */
  const tourButton = !isEmbedded() && (
    <div className={`${styles.explore} ${viewState === 'street' && place === 'wall' ? '' : styles.exploreHidden}`}>
      <Button variant="text" className={styles.overPhoto} onClick={() => goToStop(0)}>
        Tour the street
        <Icon name="arrow_forward" size={20} />
      </Button>
    </div>
  );

  return (
    // The controls take the street's light, and their tooltips with them.
    <Scheme mode={sunId === 'dusk' || sunId === 'night' ? 'dark' : 'light'}>
    <div
      ref={rootRef}
      className={`${styles.root} ${isDesigning ? styles.designing : ''} ${isBesideHouse ? styles.besideHouse : ''} ${isHouseKept ? styles.houseKept : ''} ${isUpright ? styles.upright : ''} ${cutouts && '--pipe-1' in cutouts ? styles.cutouts : ''} ${viewState === 'tour' ? styles.touring : ''} ${isTouring && isBeside ? (tour < TOUR.length ? styles.tourBeside : styles.tourEnd) : ''} ${isSettling ? styles.settling : ''} ${isRaining ? styles.raining : ''} ${arrival === 'done' ? '' : styles.arriving}`}
      style={{ ...cutouts, '--sheet': `${sheetHeight}px`, ...(isTouring && viewState === 'tour' && { '--beside': `${besideWidth()}px` }) } as CSSProperties}
    >
      {/* Held upright, the street is a band across the window, with its sky above. The road in front scrolls with it. */}
      <div ref={worldRef} className={styles.world}>
      {isUpright && <div className={`${styles.uprightSky} ${sunClass}`} aria-hidden="true" />}
      <div ref={stageRef} className={styles.stage}>
      {/* CONTINUOUS PHOTOREALISTIC LISBON STREET (ALWAYS PRESENT — YOU NEVER LEAVE THE STREET) */}
      <div
        ref={streetRef}
        className={`${styles.streetViewport} ${sunClass} ${viewState === 'street' ? styles.strolling : ''} ${isStreetAway ? styles.streetInspectFocus : ''} ${viewState === 'crafting' ? styles.streetBlurReady : ''}`}
        onScroll={handleStreetScroll}
        onWheel={
          viewState === 'tour'
            ? endTour
            : isSettling
              ? () => {
                  followedRef.current = null;
                }
              : undefined
        }
        onTouchMove={viewState === 'tour' ? endTour : undefined}
        onPointerDown={handleStreetPointerDown}
        onPointerMove={handleStreetPointerMove}
        onPointerUp={handleStreetPointerUp}
        onPointerLeave={() => {
          handleStreetPointerUp();
          setReticleVisible(false);
        }}
      >
        <div ref={signRef} className={`${styles.houseSlot} ${sign === 'sign' ? styles.startSlot : styles.startSlotWide}`}>
          <PaintedWall
            key={sign}
            wall={sign}
            paints={arrivingAtSign}
            holds={!isLightHere || (!(isWeatherKnown && areGuestsKnown) && !isLate)}
            onHere={() => setIsSignHere(true)}
            light={sunId}
            raining={isRaining}
            onPainting={
              arrivingAtSign
                ? () => {
                    if (shotRef.current.phase === 'dark') shotRef.current.phase = 'close';
                    setArrival(at => (at === 'dark' ? 'close' : at));
                  }
                : undefined
            }
            onPainted={() => leave()}
          />
          <PartyWall />
        </div>
        {/* The first house is blank, for whoever's here to design. The rest are the street's own. */}
        <div ref={emptyLotRef} className={`${styles.emptyLot} ${styles.lit}`}>
          <div className={styles.emptyLotFrame}>
            <div style={levelStyle(EMPTY_LEVEL)}>
              <img src={streetEmpty} alt="" className={styles.emptyLotPhoto} draggable={false} />
              {wallChoice && <TiledHouse choice={wallChoice} className={styles.emptyLotPhoto} />}
            </div>
            {isRaining && <span className={styles.wetSheen} aria-hidden="true" />}
            <span className={styles.streetLight} aria-hidden="true" />
            <Windows url={streetEmptyWindows} level={EMPTY_LEVEL} isNight={isNight} className={styles.emptyLotPhoto} />
          </div>
          {isRaining && (
            <Puddle>
              <div className={styles.emptyLotFrame}>
                <div style={levelStyle(EMPTY_LEVEL)}>
                  <img src={streetEmpty} alt="" className={styles.emptyLotPhoto} draggable={false} />
                  {wallChoice && <TiledHouse choice={wallChoice} className={styles.emptyLotPhoto} />}
                </div>
                <Windows url={streetEmptyWindows} level={EMPTY_LEVEL} isNight={isNight} className={styles.emptyLotPhoto} />
              </div>
            </Puddle>
          )}
          <RoofSky photoUrl={streetEmpty} level={EMPTY_LEVEL} className={`${styles.roofCut} ${styles.emptyLotPhoto}`} />
          <button
            type="button"
            className={styles.houseHitButton}
            aria-label={wallChoice && whose ? `${wallLabel}: ${houseName(wallChoice)}` : wallLabel}
            onClick={() => {
              if (!streetDragRef.current.moved) openFirstHouse();
            }}
          />
          <span className={`${styles.emptyLotPill} text-title-medium ${viewState !== 'street' ? styles.emptyLotPillHidden : ''}`}>
            {!whose && <Icon name="format_paint" size={20} />}
            {wallLabel}
          </span>
          {!isBeside && tourButton}
          <PartyWall />
        </div>
        {buildings.map((house, index) => (
          <article
            key={house.id}
            ref={el => {
              if (el) houseRefs.current.set(house.id, el);
              else houseRefs.current.delete(house.id);
            }}
            className={`${styles.houseSlot} ${styles.lit} ${isLanding && index >= inShot ? styles.offstage : ''} ${isHouseKept && house.id === activeBuildingId ? styles.openHouse : ''}`}
          >
            <div className={styles.housePhotoFrame}>
              <div style={levelStyle(house.level)}>
                <img
                  src={(isPhotoWanted(index) && house.photoUrl) || emptyPhoto(house.width)}
                  decoding="async"
                  alt={`${house.title} — Lisbon`}
                  className={styles.housePhoto}
                  style={house.width ? { aspectRatio: `auto ${house.width} / 1280` } : undefined}
                  draggable={false}
                />
              </div>
              {isRaining && <span className={styles.wetSheen} aria-hidden="true" />}
              <span className={styles.streetLight} aria-hidden="true" />
              {house.windowsUrl && <Windows url={house.windowsUrl} level={house.level} isNight={isNight} />}
            </div>
            {isRaining && isPhotoWanted(index) && house.photoUrl && (
              <Puddle>
                <div className={styles.housePhotoFrame}>
                  <div style={levelStyle(house.level)}>
                    <img src={house.photoUrl} alt="" className={styles.housePhoto} draggable={false} />
                  </div>
                  {house.windowsUrl && <Windows url={house.windowsUrl} level={house.level} isNight={isNight} />}
                </div>
              </Puddle>
            )}
            <RoofSky photoUrl={(isPhotoWanted(index) && house.photoUrl) || null} level={house.level} className={styles.roofCut} />
            <button
              type="button"
              className={styles.houseHitButton}
              aria-label={`Inspect tile from ${house.title}`}
              onPointerEnter={e => {
                if (viewState !== 'street') return;
                // The street can arrive under a pointer that hasn't moved.
                placeReticle(e);
                setReticleVisible(true);
              }}
              onPointerLeave={() => setReticleVisible(false)}
              onClick={() => {
                if (!streetDragRef.current.moved) {
                  inspectBuildingTile(house);
                }
              }}
            />
            <PartyWall />
          </article>
        ))}
        <div ref={endRef} className={`${styles.houseSlot} ${styles.endSlot} ${isLanding ? styles.offstage : ''}`}>
          <PaintedWall wall="end" paints light={sunId} raining={isRaining} />
        </div>
        {/* The pavement along the houses and the road in front of them scroll with the houses, as one. */}
        <div ref={roadRef} className={styles.road} aria-hidden="true">
          <div className={styles.roadKerb} style={{ backgroundImage: `url(${calcadaStrip})` }} />
          <div className={styles.roadAsphalt} style={foreground ? { backgroundImage: `url(${foreground.asphalt})` } : undefined} />
          <div className={styles.roadCurb} style={foreground ? { backgroundImage: `url(${foreground.curb})` } : undefined} />
          <div className={styles.roadPavement} style={foreground ? { backgroundImage: `url(${foreground.pavement})` } : undefined} />
        </div>
      </div>

      {/* Continuous foreground atmosphere: tram wires and sun wash */}
      <div className={`${styles.sunWashOverlay} ${sunClass}`} aria-hidden="true" />
      <div className={styles.tramWireOverlay} style={{ opacity: isStreetAway ? 0 : 1 }} aria-hidden="true">
        <svg ref={tramSvgRef} className={styles.tramWireSvg} viewBox="0 0 2400 260" preserveAspectRatio="none">
          <path d="M 0 38 Q 600 84 1200 44 T 2400 40" fill="none" stroke="rgba(18, 16, 15, 0.34)" strokeWidth="1.4" />
          <path d="M 0 64 Q 600 108 1200 68 T 2400 62" fill="none" stroke="rgba(18, 16, 15, 0.22)" strokeWidth="1.0" />
        </svg>
      </div>
      <div ref={shadeRef} className={styles.houseShade} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      </div>
      {isRaining && isSignHere && (
        <RainFall
          light={sunId}
          className={isStreetAway ? styles.rainAway : undefined}
          groundAt={() => {
            const world = worldRef.current?.getBoundingClientRect();
            const stage = stageRef.current?.getBoundingClientRect();
            if (!world || !stage || !world.height) return 0.93;
            return (stage.top + stage.height * GROUND_LINE - world.top) / world.height;
          }}
        />
      )}
      </div>

      <div className={`${styles.dawn} ${arrival === 'dark' ? styles.beforeDawn : ''}`} aria-hidden="true" />

      {/* Google Lens–Style Luminous Tile Viewfinder Reticle */}
      <div
        ref={reticleRef}
        className={`${styles.lensReticle} ${reticleVisible && viewState === 'street' ? styles.lensReticleVisible : ''}`}
        aria-hidden="true"
      >
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M4 15V9a5 5 0 0 1 5-5h6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M33 4h6a5 5 0 0 1 5 5v6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M44 33v6a5 5 0 0 1-5 5h-6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 44H9a5 5 0 0 1-5-5v-6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Act 1 Animated Architectural Chalk Azulejo Blueprint While Nano Banana 3 Synthesizes the Tile */}
      {viewState === 'crafting' && (
        <div className={styles.blueprintOverlay} aria-hidden="true">
          <svg className={styles.blueprintSvg} viewBox="0 0 200 200" fill="none">
            <rect x="20" y="20" width="160" height="160" rx="6" stroke="rgba(255,250,240,0.65)" strokeWidth="1.2" className={styles.chalkPath} />
            <circle cx="100" cy="100" r="56" stroke="rgba(255,250,240,0.75)" strokeWidth="1.2" className={styles.chalkPath} />
            <path
              d="M100 26 L116 84 L174 100 L116 116 L100 174 L84 116 L26 100 L84 84 Z"
              stroke="rgba(211,227,253,0.9)"
              strokeWidth="1.6"
              strokeLinejoin="round"
              className={styles.chalkPathDelay}
            />
            <path
              d="M44 44 L156 156 M156 44 L44 156 M100 20 L100 180 M20 100 L180 100"
              stroke="rgba(255,250,240,0.35)"
              strokeWidth="0.8"
              strokeDasharray="3 4"
            />
          </svg>
        </div>
      )}

      {flash && <div key={flash.key} className={styles.snapFlash} style={{ '--flash-x': `${flash.x}px` } as CSSProperties} aria-hidden="true" />}

      {postcard && (viewState === 'postcard' || postcard.leaving) && (
        // biome-ignore lint/a11y: Close and Escape do the same.
        <div className={`${styles.postcard} ${postcard.leaving ? styles.postcardLeaving : ''}`} onClick={closePostcard}>
          {postcard.parts ? (
            <div className={styles.postcardFrame}>
              <div
                className={`${styles.postcardCard} ${styles.postcardMailed}`}
                role="img"
                aria-label={`Postcard: ${postcard.name}`}
                style={{ '--postmark-ink': POSTMARK_INK, '--stamp-at': `${MAILING.stamp - MAILING.flash}ms`, '--postmark-at': `${postcard.isResent ? 0 : MAILING.postmark - MAILING.flash}ms` } as CSSProperties}
              >
                {(['card', 'photo', 'stamp', 'postmark'] as const).map(part => {
                  const { src, box } = postcard.parts![part];
                  if (part === 'postmark' && postcard.unsentId) return null;
                  return (
                    <img
                      key={part}
                      src={src}
                      alt=""
                      draggable={false}
                      className={styles[`postcard_${part}`]}
                      style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            postcard.url && <img src={postcard.url} alt={`Postcard: ${postcard.name}`} draggable={false} />
          )}
        </div>
      )}

      {/* 3D FLOATING CERAMIC TILE LAYER (Centered Above Bottom Dock During Inspect, 1020C Kiln & Act 3 Building) */}
      <canvas
        ref={glCanvasRef}
        className={`${styles.glLayer} ${!isInspectOrKiln || viewState === 'postcard' ? styles.glLayerHidden : ''} ${isGivingWay ? styles.glLayerGivesWay : ''}`}
        onPointerDown={handleGlPointerDown}
        onPointerMove={handleGlPointerMove}
        onPointerUp={handleGlPointerUp}
      />

      {/* The browser is holding the sound back until someone touches the street. Any tap will do: this says so. */}
      {(arrival !== 'done' || isLanding) && (
        <div className={`${styles.soundHint} ${soundPlaying || arrival === 'done' ? styles.soundHintHidden : ''}`}>
          <Button variant="text" icon="volume_up" className={styles.overPhoto}>
            Turn on sound
          </Button>
        </div>
      )}

      {isBeside && tourButton}

      {HAS_MODEL && !isEmbedded() && arrival === 'done' && viewState === 'street' && (
        <div className={`${styles.makerButton} ${isMaker ? '' : styles.makerButtonQuiet}`}>
          <Button variant="text" icon="construction" className={styles.overPhoto} onClick={() => setViewState('maker')}>
            {queue.running ? 'Building…' : 'Maker'}
          </Button>
        </div>
      )}

      {/* ONE PERSISTENT MORPHING BOTTOM M3 DOCK (Stroll <-> Inspect <-> Create <-> Status) */}
      <div className={styles.dockAnchor}>
        <p role="status" className={`${styles.lightNote} text-body-medium ${lightNote && viewState === 'street' ? styles.lightNoteShown : ''}`}>
          {noteOf === 'rain'
            ? chosenRain === null
              ? `${nextRain ? 'Raining' : 'Dry'} in Lisbon now`
              : nextRain
                ? 'Rain'
                : 'No rain'
            : `${chosenSun ? sunLabel : lisbonNow(now).note}${chosenRain === null && nextRain ? ', and raining' : ''}`}
        </p>
        {undo && (viewState === 'street' || viewState === 'studio' || viewState === 'tour') && (
          <Snackbar
            className={styles.note}
            action={{
              label: undo.action ?? 'Undo',
              onClick: () => {
                undo.run();
                setUndo(null);
              },
            }}
          >
            {undo.note}
          </Snackbar>
        )}
        {viewState === 'street' && saveError && (
          <p role="alert" className={`${styles.note} rounded-md bg-error-container px-4 py-3 text-body-medium text-on-error-container`}>
            {saveError}
          </p>
        )}

        <div
          key={isWorking ? 'working' : isTouring && viewState !== 'postcard' ? 'tour' : barPanel ? 'street' : viewState}
          ref={sheetRef}
          className={`${styles.dockSurface} ${isDockExpanded ? styles.dockSurfaceExpanded : ''} ${viewState === 'street' || barPanel ? styles.dockBar : ''}`}
        >
          {/* STATE 1: STROLL BAR */}
          {(viewState === 'street' || barPanel) && (
            <TooltipGroup>
            <nav className={styles.strollBar} aria-label="Houses on the street">
              <div className={`${styles.barDesign} ${isBarDesignHidden ? styles.barDesignHidden : ''}`} inert={isBarDesignHidden}>
                <Button icon="format_paint" onClick={started ? openFirstHouse : () => openOnStreetComposer()}>
                  {started ? 'Your house' : blankLabel.replace('another house', 'another')}
                </Button>
              </div>

              <StreetNav
                houses={navHouses}
                activeId={place === 'house' ? activeBuildingId : null}
                onHouse={scrollToBuilding}
              />

              <span className={styles.dockDivider} aria-hidden="true" />

              <Tooltip label={`Light: ${sunLabel}`}>
                <IconButton
                  icon={SUN_ICONS[nextSun]}
                  label={chosenSun ? `Light: ${sunLabel}` : `Light: Lisbon now, ${lisbonNow(now).time}`}
                  className={styles.evenIcon}
                  style={EVEN[SUN_ICONS[nextSun]]}
                  onClick={cycleSun}
                />
              </Tooltip>

              <Tooltip label={nextRain ? 'Weather: Rain' : 'Weather: Clear'}>
                <IconButton
                  icon={nextRain ? 'rainy' : 'cloud'}
                  label={`${chosenRain === null ? 'Weather: Lisbon now' : 'Weather'}, ${nextRain ? 'raining' : 'dry'}`}
                  className={styles.evenIcon}
                  onClick={toggleRain}
                />
              </Tooltip>

              <div
                className={`${styles.soundControlWrap} ${isSoundOffered ? styles.soundOffered : ''}`}
                // A phone has its own volume buttons, and Safari drops a first tap that opens something on hover.
                onPointerEnter={e => {
                  if (e.pointerType === 'mouse') setShowVolume(true);
                }}
                onPointerLeave={e => {
                  // A drag that strays off the slider keeps it open until the button is let go (onPointerUp).
                  if (!e.buttons) setShowVolume(false);
                }}
                onFocus={e => {
                  if (e.target.matches(':focus-visible')) setShowVolume(true);
                }}
                onBlur={e => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setShowVolume(false);
                }}
              >
                {isSoundOffered ? (
                  <Button variant="text" icon="volume_off" onClick={turnOnSound}>
                    Turn on sound
                  </Button>
                ) : (
                  <IconButton
                    icon={muted || volume === 0 || !soundPlaying ? 'volume_off' : 'volume_up'}
                    label={muted || !soundPlaying ? 'Turn on sound' : 'Mute sound'}
                    // Hovering it opens the volume, in the same place a tooltip would be.
                    title={undefined}
                    onPointerDown={() => {
                      pressedSilentRef.current = !muted && !soundPlaying;
                    }}
                    onKeyDown={() => {
                      pressedSilentRef.current = !muted && !soundPlaying;
                    }}
                    onClick={() => {
                      // A mouse or key has already started it by now, so ask what was true before the press.
                      const wasSilent = pressedSilentRef.current;
                      pressedSilentRef.current = false;
                      if (wasSilent || muted || !soundPlaying) {
                        turnOnSound();
                        return;
                      }
                      setMuted(true);
                      getAudio().setMuted(true);
                    }}
                  />
                )}

                {showVolume && (
                  <div className={styles.volumePopover}>
                    <SlimSlider
                      step={0.05}
                      value={muted ? 0 : volume}
                      onPointerUp={e => {
                        if (!e.currentTarget.closest(`.${styles.soundControlWrap}`)?.matches(':hover')) setShowVolume(false);
                      }}
                      onChange={e => {
                        const v = Number(e.target.value);
                        setVolume(v);
                        const isZero = v === 0;
                        setMuted(isZero);
                        getAudio().setMuted(isZero);
                        getAudio().setVolume(v);
                      }}
                      aria-label="Soundscape volume"
                    />
                  </div>
                )}
              </div>

              <Tooltip label="Share" disabled={barPanel === 'share'}>
                <IconButton
                  ref={shareButtonRef}
                  icon="ios_share"
                  label="Share the street"
                  aria-expanded={barPanel === 'share'}
                  aria-haspopup="dialog"
                  className={`${styles.evenIcon} ${barPanel === 'share' ? styles.barPanelOpener : ''}`}
                  style={EVEN.ios_share}
                  onClick={() => toggleBarPanel('share')}
                />
              </Tooltip>
              <Tooltip label="About" disabled={barPanel === 'about'}>
                <IconButton
                  ref={aboutButtonRef}
                  icon="info"
                  label="About the street"
                  aria-expanded={barPanel === 'about'}
                  aria-haspopup="dialog"
                  className={`${styles.evenIcon} ${barPanel === 'about' ? styles.barPanelOpener : ''}`}
                  style={EVEN.info}
                  onClick={() => toggleBarPanel('about')}
                />
              </Tooltip>
            </nav>
            </TooltipGroup>
          )}

          {(viewState === 'tour' || viewState === 'inspect') && tour !== null && (
            <TourCard
              stops={TOUR}
              at={tour}
              onGo={goToStop}
              designLabel={wallLabel}
              onDesign={() => {
                const lasts = walkTo(emptyLotRef.current, isBeside ? BESIDE_WIDTH : 0, 3600);
                stepRef.current = window.setTimeout(() => {
                  setTour(null);
                  openFirstHouse();
                }, lasts);
              }}
              onClose={viewState === 'inspect' ? returnToStreet : endTour}
            />
          )}

          {/* STATE 2: INSPECT SHEET (Anchored Cleanly Below the Centered Floating 3D Tile) */}
          {viewState === 'inspect' && !isTouring && (
            <div className={styles.inspectInner}>
              <div className={styles.inspectHeader}>
                <div className={styles.inspectTitleGroup}>
                  <h2 className={`${styles.inspectTitle} text-title-large`}>{activeBuilding.title}</h2>
                  <p className={`${styles.origin} text-body-medium`}>
                    {activeBuilding.own
                      ? activeBuilding.own.name
                        ? houseName(activeBuilding.own.choice)
                        : 'Your design'
                      : activeBuilding.isRemix
                        ? activeBuilding.inspiredBy && `Inspired by ${activeBuilding.inspiredBy}`
                        : activeBuilding.period}
                    {activeBuilding.creatorName && (
                      <>
                        {activeBuilding.inspiredBy && ' · '}
                        {activeBuilding.inspiredBy ? 'design by ' : 'Design by '}
                        {activeBuilding.creatorUrl ? (
                          <a href={activeBuilding.creatorUrl} target="_blank" rel="noreferrer">
                            {activeBuilding.creatorName}
                          </a>
                        ) : (
                          activeBuilding.creatorName
                        )}
                      </>
                    )}
                  </p>
                </div>
                <IconButton icon="close" label="Back to street" onClick={returnToStreet} />
              </div>

              <p className={`${styles.inspectMeaning} text-body-medium`}>{activeBuilding.meaning}</p>
              {(activeBuilding.own || activeBuilding.id === justMade) && (
                <p role="status" className="text-body-medium text-on-surface">
                  {!activeBuilding.own
                    ? 'Yours, and on the street for everyone.'
                    : activeBuilding.own.sent
                      ? 'Sent. Only you can see it here for now.'
                      : 'Only you can see this one.'}
                  {sending.error && activeBuilding.own && !activeBuilding.own.sent && ` ${sending.error}`}
                </p>
              )}

              <div className={styles.inspectFooter}>
                <TooltipGroup>
                  <div className={styles.pigmentStrip}>
                    {activeBuilding.palette.map(swatch => (
                      <Tooltip key={swatch.name} label={swatch.mineral} side="bottom">
                        <button
                          type="button"
                          className={styles.pigmentDotBtn}
                          style={{ backgroundColor: swatch.hex }}
                          aria-label={swatch.mineral}
                        />
                      </Tooltip>
                    ))}
                  </div>
                </TooltipGroup>

                <div className={styles.actionGroup}>
                  <Button
                    icon="format_paint"
                    onClick={() => openOnStreetComposer(activeBuilding.eraId, activeBuilding.own?.choice)}
                  >
                    Remix it
                  </Button>
                  {activeBuilding.own && !activeBuilding.own.sent && (
                    <Button variant="tonal" icon="send" disabled={sending.isSending} onClick={() => void sendOwn(activeBuilding)}>
                      {sending.isSending ? 'Sending…' : 'Send to the street'}
                    </Button>
                  )}
                  <Button variant="outlined" icon="mail" onClick={() => void openPostcard()}>
                    Postcard
                  </Button>
                  {activeBuilding.own && <OwnActions onRemove={() => removeOwn(activeBuilding)} />}
                </div>
              </div>
            </div>
          )}

          {/* THE WHOLE STREET TO SEND, AND WHO MADE IT: ABOVE THE BAR */}
          {barPanel && (
            <div
              key={barPanel}
              ref={barPanelRef}
              role="dialog"
              tabIndex={-1}
              aria-label={barPanel === 'share' ? 'Share the street' : 'About the street'}
              className={styles.barPanel}
            >
              {barPanel === 'share' ? (
                <ShareSheet link={`${window.location.origin}${address}`} drawStreet={drawStreet} onClose={closeBarPanel} />
              ) : (
                <AboutSheet howItWasMade={howItWasMade} sources={sources} onClose={closeBarPanel} />
              )}
            </div>
          )}

          {/* THE MAKER'S TOOLS, IN A LOCAL STUDIO */}
          {HAS_MODEL && viewState === 'maker' && (
            <MakerSheet
              isMaker={isMaker}
              onMaker={next => {
                setIsMaker(next);
                localStorage.setItem(MAKER_KEY, next ? 'on' : 'off');
              }}
              queue={queue.houses}
              running={queue.running}
              onRun={() => void queue.run()}
              onRetry={queue.retry}
              onRemove={({ id, from }) => {
                queue.remove(id);
                // A sent design goes back among the designs.
                if (from) giveBack(from);
              }}
              onRestore={queued => {
                queue.restore(queued);
                if (queued.from) take(queued.from);
              }}
              onKeep={keepQueued}
              taken={taken}
              onTake={each => {
                queue.add(each.choice, { creatorName: each.name, from: each.id });
                take(each.id);
              }}
              onDecline={take}
              onUndecline={giveBack}
              built={buildings.flatMap(({ id, title, isRemix, own, tileUrl }) => (isRemix && !own && tileUrl ? [{ id, title, tileUrl }] : []))}
              onReplay={id => void replayBuild(id)}
              address={address}
              onClose={() => setViewState('street')}
            />
          )}

          {/* THE POSTCARD */}
          {viewState === 'postcard' && postcard && (
            <PostcardBar
              name={postcard.name}
              url={postcard.url}
              unsent={unsentHouse ? { ...sending, onSend: () => void sendAgain(unsentHouse) } : null}
              onClose={closePostcard}
            />
          )}

          {/* THE FIRST HOUSE, DESIGNED */}
          {viewState === 'wall' && whose && wallChoice && (
            <WallSheet
              whose={whose}
              choice={wallChoice}
              name={whose === 'mine' ? ownerName : (guest?.name ?? '')}
              onName={setOwnerName}
              onPostcard={() => void openPostcard()}
              onMake={() => {
                setChoice(wallChoice);
                setStarted(true);
                openOnStreetComposer();
              }}
              onEdit={() => openOnStreetComposer()}
              onStartOver={() => {
                clearDesign();
                returnToStreet();
              }}
              next={
                canBuild
                  ? { kind: 'build', onBuild: () => void handleBuildOnStreet(), left: isMaker ? null : housesLeft }
                  : { kind: 'send', onSend: () => void handleSend(), ...sending }
              }
              onClose={returnToStreet}
            />
          )}

          {/* STATE 3: DESIGN THE FIRST HOUSE */}
          {viewState === 'studio' && (
            <HouseMaker
              choice={choice}
              isBlank={!started}
              onChange={next => {
                setStarted(true);
                setChoice(next);
              }}
              tiles={SEED_TILES}
              firstStep={firstStep}
              error={genError}
              onTouch={() => getAudio().haptic(5)}
              onStroke={() => getAudio().brush(8)}
              onFinish={() => {
                setStarted(true);
                setFinished(true);
                openWall();
              }}
              onStartOver={started ? clearDesign : null}
              onClose={returnToStreet}
            />
          )}

          {/* STATE 4: CONTINUOUS 3-ACT GLAZE PROGRESS BAR (NO BLINKING DOTS) */}
          {isWorking && (
            <div className={styles.craftProgressCard}>
              <div className="flex items-baseline justify-between gap-3" role="status">
                <span className="text-label-large text-on-surface">{workingOn}</span>
                {pendingPreview?.title && <span className="text-body-medium text-primary">{pendingPreview.title}</span>}
              </div>
              <LinearProgress value={buildProgress} label={workingOn} />
            </div>
          )}
        </div>
      </div>
    </div>
    </Scheme>
  );
}
