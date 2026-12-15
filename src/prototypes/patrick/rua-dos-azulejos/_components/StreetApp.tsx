import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { callFunction } from '@module/functions';
import type { PigmentSwatch } from '../_data/azulejos';
import { ERAS, SUN_PRESETS, type SunPreset } from '../_data/eras';
import { SAVED_HOUSES } from '../_data/savedHouses';
import type house from '../_functions/house';
import type saveHouse from '../_functions/save-house';
import type tile from '../_functions/tile';
import { StreetSound } from '../_lib/streetSound';
import { buildNormalMapFromPaintCanvas } from '../_lib/tileTextures';
import { WebGLFacadeEngine } from '../_lib/webglFacadeEngine';
import calcadaStrip from '../assets/calcada-strip.jpg';
import street1500 from '../assets/street-1500.jpg';
import street1640 from '../assets/street-1640.jpg';
import street1700 from '../assets/street-1700.jpg';
import street1755 from '../assets/street-1755.jpg';
import street1880 from '../assets/street-1880.jpg';
import street1895 from '../assets/street-1895.jpg';
import street1960 from '../assets/street-1960.jpg';
import streetEmpty from '../assets/street-empty.jpg';
import tile1500 from '../assets/tile-1500.jpg';
import tile1640 from '../assets/tile-1640.jpg';
import tile1700 from '../assets/tile-1700.jpg';
import tile1755 from '../assets/tile-1755.jpg';
import tile1880 from '../assets/tile-1880.jpg';
import tile1895 from '../assets/tile-1895.jpg';
import tile1960 from '../assets/tile-1960.jpg';
import meta from '../meta.json';
import { signPainted, StreetSign } from './StreetSign';
import styles from './StreetApp.module.css';

type ReliefMode = 'majolica' | 'aresta';
type PaletteMood = 'match' | 'cobalt' | 'emerald' | 'ochre' | 'polychrome';
type ViewState = 'street' | 'inspect' | 'studio' | 'crafting' | 'kiln' | 'building';

interface StreetBuilding {
  id: string;
  houseNumber: number;
  period: string;
  title: string;
  meaning: string;
  palette: PigmentSwatch[];
  accentHex: string;
  photoUrl: string;
  isRemix: boolean;
  inspiredBy?: string;
  creatorName?: string;
  eraId?: string;
  /** Its tile on its own, for a generated house. */
  tileUrl?: string;
  reliefMode?: ReliefMode;
}

interface PendingTilePreview {
  title: string;
  curatorNote: string;
  inspiredBy: string;
  palette: PigmentSwatch[];
}

// 'match' draws its swatch from the chosen traditions, so it has no color of its own.
const PALETTE_MOODS: Array<{ id: PaletteMood; label: string; bg?: string }> = [
  { id: 'match', label: 'Traditional' },
  { id: 'cobalt', label: 'Blue', bg: '#1b4791' },
  { id: 'emerald', label: 'Green', bg: '#1d6e52' },
  { id: 'ochre', label: 'Ochre', bg: '#d29327' },
  { id: 'polychrome', label: 'Many', bg: 'linear-gradient(135deg, #1b4791 33%, #d29327 33% 66%, #c45335 66%)' },
];

interface StreetAppProps {
  initialEraId?: string | null;
}

const TILE_SIZE = 512;
/** Quiet on purpose: the street should be felt more than heard. */
const START_VOLUME = 0.25;
const SKETCH_SIZE = 280;

const SEED_PHOTOS: Record<string, string> = {
  'hispano-moresque': street1500,
  'ponta-de-diamante-alfama': street1640,
  'azul-e-branco': street1700,
  'pombaline-bica': street1755,
  'estampilha-camelia-lapa': street1880,
  'viuva-lamego-intendente': street1895,
  'maria-keil-modernist': street1960,
};

const SEED_TILES: Record<string, string> = {
  'hispano-moresque': tile1500,
  'ponta-de-diamante-alfama': tile1640,
  'azul-e-branco': tile1700,
  'pombaline-bica': tile1755,
  'estampilha-camelia-lapa': tile1880,
  'viuva-lamego-intendente': tile1895,
  'maria-keil-modernist': tile1960,
};

const SPARK_IDEAS = [
  'Swallows & figs',
  'Lemon blossoms',
  'Compass & waves',
  'Sardines & nets',
];

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

// A tile's picture, cropped square at the size the 3D tile is painted from.
async function loadTileCanvas(url: string) {
  const image = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;
  const side = Math.min(image.width, image.height);
  canvas
    .getContext('2d')
    ?.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, TILE_SIZE, TILE_SIZE);
  return canvas;
}

// A picture as a JPEG, which for a photo is a fraction of the size the model sends.
async function toJpeg(url: string, quality: number) {
  const image = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  return canvas.toDataURL('image/jpeg', quality);
}

function SunGlyph({ id }: { id: SunPreset['id'] }) {
  if (id === 'dawn') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v3" />
        <path d="m4.93 10.93 1.41 1.41" />
        <path d="M2 18h20" />
        <path d="m19.07 10.93-1.41 1.41" />
        <path d="M16 18a4 4 0 0 0-8 0" />
      </svg>
    );
  }
  if (id === 'noon') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }
  if (id === 'golden') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 10V4" />
        <path d="m4.93 10.93 1.41 1.41" />
        <path d="M2 18h20" />
        <path d="m19.07 10.93-1.41 1.41" />
        <path d="M16 18a4 4 0 0 0-8 0" />
        <path d="M8 22h8" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function SparkleGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
    </svg>
  );
}

export function StreetApp({ initialEraId }: StreetAppProps) {
  const streetRef = useRef<HTMLDivElement | null>(null);
  const emptyLotRef = useRef<HTMLButtonElement | null>(null);
  const tramSvgRef = useRef<SVGSVGElement | null>(null);
  const groundRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const houseRefs = useRef<Map<string, HTMLElement>>(new Map());
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<WebGLFacadeEngine | null>(null);
  const audioRef = useRef<StreetSound | null>(null);

  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSketchPtRef = useRef<{ x: number; y: number } | null>(null);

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

  const seedBuildings: StreetBuilding[] = useMemo(
    () => [
      ...ERAS.map((era, idx) => ({
        id: era.id,
        houseNumber: idx + 1,
        period: era.period,
        title: era.name,
        meaning: era.meaning,
        palette: era.palette,
        accentHex: era.accentHex,
        photoUrl: SEED_PHOTOS[era.id] ?? street1500,
        isRemix: false,
        eraId: era.id,
      })),
      ...SAVED_HOUSES.map((saved, idx) => ({
        id: saved.id,
        houseNumber: ERAS.length + idx + 1,
        period: 'New',
        title: saved.title,
        meaning: saved.curatorNote,
        palette: saved.palette,
        accentHex: '#0b57d0',
        photoUrl: saved.photoUrl,
        isRemix: true,
        inspiredBy: saved.inspiredBy,
        creatorName: saved.creatorName || undefined,
        tileUrl: saved.tileUrl,
        reliefMode: saved.reliefMode,
      })),
    ],
    [],
  );

  const [buildings, setBuildings] = useState<StreetBuilding[]>(seedBuildings);
  const [activeBuildingId, setActiveBuildingId] = useState<string>(
    initialEraId && ERAS.some(e => e.id === initialEraId) ? initialEraId : ERAS[0].id,
  );
  // A link to one tradition opens on its house. Otherwise the street starts at its sign, before the first house.
  const [arrivingAtSign] = useState(() => !ERAS.some(e => e.id === initialEraId));
  const [atSign, setAtSign] = useState(arrivingAtSign);
  const signRef = useRef<HTMLDivElement | null>(null);
  const [viewState, setViewState] = useState<ViewState>('street');
  const [sunId, setSunId] = useState<SunPreset['id']>('golden');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(START_VOLUME);
  const [showVolume, setShowVolume] = useState(false);
  const [reticleVisible, setReticleVisible] = useState(false);

  // Inspect state
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [inspectGrid, setInspectGrid] = useState<1 | 2>(1);
  const [hoveredMineral, setHoveredMineral] = useState<string | null>(null);

  // On-Street Composer state (pick 1 or 2 neighbor styles + optional palette mood + optional creator signature)
  const [prompt, setPrompt] = useState('');
  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([ERAS[0].id]);
  const [paletteMood, setPaletteMood] = useState<PaletteMood>('match');
  const [blending, setBlending] = useState(false);
  // Asked while the house is being made, so it's read when the house arrives, not when the making starts.
  const [creatorName, setCreatorName] = useState('');
  const creatorNameRef = useRef('');
  creatorNameRef.current = creatorName.trim();
  const [showSketchPad, setShowSketchPad] = useState(false);
  const [hasSketch, setHasSketch] = useState(false);
  // The drawing outlives its canvas, which goes away whenever the pad closes.
  const sketchRef = useRef<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingPreview, setPendingPreview] = useState<PendingTilePreview | null>(null);
  const [buildProgress, setBuildProgress] = useState<number>(0);

  // Derive glaze surface naturally from the chosen street neighbors (no ceramics jargon toggle needed)
  const derivedReliefMode: ReliefMode = useMemo(
    () =>
      selectedStyleIds.some(id => (ERAS.find(e => e.id === id)?.reliefStrength ?? 0) > 0.4)
        ? 'aresta'
        : 'majolica',
    [selectedStyleIds],
  );

  const activeBuilding = useMemo(
    () => buildings.find(b => b.id === activeBuildingId) ?? buildings[1] ?? buildings[0],
    [buildings, activeBuildingId],
  );

  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = new StreetSound(START_VOLUME);
    return audioRef.current;
  }, []);

  // The street's sound starts with the first click or key, which browsers require, and ends with the view
  useEffect(() => {
    const wake = () => getAudio().wake();
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [getAudio]);

  // A tile in hand muffles the street, and a house being made is heard: painted, fired, then laid
  useEffect(() => {
    const audio = getAudio();
    const making =
      viewState === 'crafting' ? 'painting' : viewState === 'kiln' ? 'firing' : viewState === 'building' ? 'laying' : null;
    audio.setClose(viewState === 'inspect' || making !== null);
    audio.setMaking(making);
  }, [getAudio, viewState]);

  useEffect(() => {
    getAudio().setEvening(sunId === 'dusk');
  }, [getAudio, sunId]);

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

      // Upgrade every tradition on the 3D engine to their matching photorealistic Nano Banana 3 tile textures
      for (const era of ERAS) {
        const tileUrl = SEED_TILES[era.id];
        if (!tileUrl) continue;
        const img = new Image();
        img.onload = () => {
          if (engineRef.current !== engine) return;
          const c = document.createElement('canvas');
          c.width = TILE_SIZE;
          c.height = TILE_SIZE;
          const ctx = c.getContext('2d');
          if (!ctx) return;
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, TILE_SIZE, TILE_SIZE);
          const relief = era.reliefStrength > 0.4 ? 'aresta' : 'majolica';
          const norm = buildNormalMapFromPaintCanvas(c, relief);
          engine.setEraPhotoTexture(era.id, c, norm);
        };
        img.src = tileUrl;
      }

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

  // Center the sign, or the linked house, on mount
  useEffect(() => {
    const el = arrivingAtSign ? signRef.current : houseRefs.current.get(activeBuildingId);
    if (el) {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, inline: 'center', block: 'nearest' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearSketch = useCallback(() => {
    const c = sketchCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(0, 0, SKETCH_SIZE, SKETCH_SIZE);
    sketchRef.current = null;
    setHasSketch(false);
  }, []);

  useEffect(() => {
    const canvas = sketchCanvasRef.current;
    if (!showSketchPad || viewState !== 'studio' || !canvas) return;
    const kept = sketchRef.current;
    if (!kept) {
      clearSketch();
      return;
    }
    void loadImage(kept).then(image => canvas.getContext('2d')?.drawImage(image, 0, 0));
  }, [showSketchPad, viewState, clearSketch]);

  const scrollToBuilding = useCallback(
    (id: string) => {
      setActiveBuildingId(id);
      setAtSign(false);
      const el = houseRefs.current.get(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
      getAudio().haptic(5);
    },
    [getAudio],
  );

  const handleStreetScroll = () => {
    const container = streetRef.current;
    if (!container) return;

    if (tramSvgRef.current) {
      const parallaxOffset = -(container.scrollLeft * 0.12) % 360;
      tramSvgRef.current.style.transform = `translate3d(${parallaxOffset}px, 0, 0)`;
    }
    if (groundRef.current) {
      groundRef.current.style.backgroundPositionX = `${-container.scrollLeft}px`;
    }

    const house = signRef.current?.clientWidth;
    if (house) getAudio().setPosition((container.scrollLeft + container.clientWidth / 2) / house);

    if (viewState !== 'street') return;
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
    const sign = signRef.current;
    // A wide window can't center the sign, so the start of the street counts as being at it.
    const signIsClosest =
      !!sign && (container.scrollLeft < 8 || Math.abs(sign.offsetLeft + sign.clientWidth / 2 - center) < minDist);
    if (signIsClosest !== atSign) setAtSign(signIsClosest);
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
      setActiveBuildingId(building.id);
      setHoveredMineral(null);
      setShowSymmetry(false);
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

  const returnToStreet = useCallback(() => {
    setViewState('street');
    setShowSymmetry(false);
    setShowSketchPad(false);
    setHoveredMineral(null);
    engineRef.current?.setShowSymmetry(false);
    engineRef.current?.setHeroOnly(true);
    engineRef.current?.setMode('wall');
    getAudio().returnTile();
  }, [getAudio]);

  // Stay ON THE STREET — glide smoothly right over to the sunlit bare lime-plaster townhouse and morph the dock into the Composer!
  const openOnStreetComposer = useCallback(
    (seedEraId?: string) => {
      setReticleVisible(false);
      setGenError(null);
      setShowSymmetry(false);
      setViewState('studio');
      if (seedEraId && ERAS.some(e => e.id === seedEraId)) {
        setSelectedStyleIds([seedEraId]);
        setBlending(false);
      }
      engineRef.current?.setHeroOnly(true);
      engineRef.current?.setMode('wall');
      getAudio().haptic(5);

      window.requestAnimationFrame(() => {
        emptyLotRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    },
    [getAudio],
  );

  // A click switches tradition. Only while blending does it add a second, or take one away.
  const pickStyle = (eraId: string) => {
    getAudio().haptic(5);
    setSelectedStyleIds(prev => {
      if (!blending) return [eraId];
      if (prev.includes(eraId)) return prev.length > 1 ? prev.filter(id => id !== eraId) : prev;
      return [prev[0], eraId];
    });
  };

  const toggleBlending = () => {
    getAudio().haptic(5);
    if (blending) setSelectedStyleIds(prev => prev.slice(0, 1));
    setBlending(!blending);
  };

  const cycleSun = useCallback(() => {
    const idx = SUN_PRESETS.findIndex(s => s.id === sunId);
    const next = SUN_PRESETS[(idx + 1) % SUN_PRESETS.length];
    setSunId(next.id);
    engineRef.current?.setSunPreset(next);
    getAudio().haptic(5);
  }, [getAudio, sunId]);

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
        setBuildProgress(p => (p < 95 ? p + 1.8 : p));
      }, 450);
      return () => window.clearInterval(id);
    }
    setBuildProgress(0);
    return undefined;
  }, [viewState]);

  const handleBuildOnStreet = async () => {
    if (viewState === 'crafting' || viewState === 'kiln' || viewState === 'building') return;
    const engine = engineRef.current;
    setGenError(null);
    setSaveError(null);
    setShowSketchPad(false);

    const primaryEraId = selectedStyleIds[0] ?? ERAS[0].id;
    const fusionEraId = selectedStyleIds[1] ?? null;

    const sketchDataUrl = hasSketch ? sketchRef.current : null;

    setViewState('crafting');
    setPendingPreview(null);
    getAudio().haptic(5);

    try {
      // Stage 1: Synthesize museum-grade ceramic tile + honest contemporary remix note
      const tileData = await callFunction<typeof tile>(meta, 'tile', {
        prompt: prompt.trim(),
        primaryEraId,
        fusionEraId,
        reliefMode: derivedReliefMode,
        paletteMood,
        sketchDataUrl,
      });

      const tileCanvas = await loadTileCanvas(tileData.imageDataUrl);
      const normalCanvas = buildNormalMapFromPaintCanvas(tileCanvas, derivedReliefMode);
      const pEra = ERAS.find(e => e.id === primaryEraId);
      const fEra = fusionEraId ? ERAS.find(e => e.id === fusionEraId) : null;
      const inspiredBy = fEra && pEra
        ? `${pEra.name} × ${fEra.name}`
        : pEra?.name ?? 'Lisboa';

      const previewInfo: PendingTilePreview = {
        title: tileData.title || 'New Azulejo',
        curatorNote: tileData.curatorNote || 'A contemporary azulejo remix crafted for the Lisbon street.',
        inspiredBy,
        palette: Array.isArray(tileData.palette) ? tileData.palette : ERAS[0].palette,
      };
      setPendingPreview(previewInfo);

      // Act 2: Float & fire the single 3D tile at 1020C right in front of the sunlit bare plaster townhouse!
      if (engine) {
        engine.setHeroOnly(true);
        engine.setInspectGrid(1);
        engine.setCustomMode(tileCanvas, normalCanvas, false, false);
        engine.triggerKilnFire();
      }
      setViewState('kiln');

      const kilnWait = new Promise<void>(resolve => window.setTimeout(resolve, 2600));

      // Extract rightmost strip of the current last house for Nano Banana 3 street continuity
      let neighborEdgeDataUrl: string | null = null;
      const lastHouse = buildings[buildings.length - 1];
      if (lastHouse?.photoUrl) {
        try {
          const nImg = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.crossOrigin = 'anonymous';
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Neighbor load failed'));
            el.src = lastHouse.photoUrl;
          });
          const stripW = Math.max(120, Math.round(nImg.width * 0.22));
          const c = document.createElement('canvas');
          c.width = stripW;
          c.height = nImg.height;
          const nctx = c.getContext('2d');
          if (nctx) {
            nctx.drawImage(nImg, nImg.width - stripW, 0, stripW, nImg.height, 0, 0, stripW, nImg.height);
            neighborEdgeDataUrl = c.toDataURL('image/jpeg', 0.8);
          }
        } catch {
          neighborEdgeDataUrl = null;
        }
      }

      // Stage 2: Construct the new photorealistic Lisbon townhouse in parallel with the 3D kiln firing
      const streetPromise = callFunction<typeof house>(meta, 'house', {
        tileDataUrl: tileCanvas.toDataURL('image/png'),
        neighborEdgeDataUrl,
        sunId,
        title: previewInfo.title,
      });

      await kilnWait;
      // Act 3: Visually lay your newly fired ceramic tiles row-by-row across the facade in 3D while Nano Banana 3 finishes cladding!
      if (engine) {
        engine.startCladdingAnimation();
      }
      setViewState('building');
      const { streetDataUrl: streetPhotoUrl } = await streetPromise;

      const newId = `house-${Date.now()}`;
      const signedBy = creatorNameRef.current;
      const newHouse: StreetBuilding = {
        id: newId,
        houseNumber: buildings.length + 1,
        period: 'New',
        title: previewInfo.title,
        meaning: previewInfo.curatorNote,
        palette: previewInfo.palette,
        accentHex: '#0b57d0',
        photoUrl: streetPhotoUrl,
        isRemix: true,
        inspiredBy: previewInfo.inspiredBy,
        creatorName: signedBy || undefined,
        tileUrl: tileCanvas.toDataURL('image/jpeg', 0.9),
        reliefMode: derivedReliefMode,
      };

      setBuildings(prev => [...prev, newHouse]);
      // The house stands either way; a failed save only means it goes with the page.
      toJpeg(streetPhotoUrl, 0.88)
        .then(photo =>
          callFunction<typeof saveHouse>(meta, 'save-house', {
            id: newId,
            title: newHouse.title,
            curatorNote: newHouse.meaning,
            inspiredBy: previewInfo.inspiredBy,
            creatorName: signedBy,
            palette: newHouse.palette,
            reliefMode: derivedReliefMode,
            photo,
            tile: newHouse.tileUrl!,
          }),
        )
        .catch(err =>
          setSaveError(`This house isn’t saved, so it goes when you reload. ${err instanceof Error ? err.message : ''}`),
        );
      setActiveBuildingId(newId);
      setPrompt('');
      sketchRef.current = null;
      setHasSketch(false);
      setPendingPreview(null);
      setViewState('street');
      engine?.setHeroOnly(true);
      engine?.setInspectGrid(1);
      engine?.setMode('wall');
      getAudio().houseArrives();

      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = houseRefs.current.get(newId);
          el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }, 80);
      });
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Generation failed.');
      setViewState('studio');
      engine?.setMode('wall');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (viewState === 'inspect' || viewState === 'studio')) {
        returnToStreet();
      } else if (viewState === 'street' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const idx = buildings.findIndex(b => b.id === activeBuildingId);
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + buildings.length) % buildings.length;
        scrollToBuilding(buildings[nextIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeBuildingId, buildings, returnToStreet, scrollToBuilding, viewState]);

  // Street drag-to-stroll
  const handleStreetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((viewState !== 'street' && viewState !== 'studio') || !streetRef.current) return;
    streetDragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: streetRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleStreetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reticleRef.current && viewState === 'street') {
      reticleRef.current.style.left = `${e.clientX}px`;
      reticleRef.current.style.top = `${e.clientY}px`;
    }
    if (!streetDragRef.current.active || !streetRef.current) return;
    const dx = e.clientX - streetDragRef.current.startX;
    if (Math.abs(dx) > 6) streetDragRef.current.moved = true;
    streetRef.current.scrollLeft = streetDragRef.current.scrollLeft - dx;
  };

  const handleStreetPointerUp = () => {
    streetDragRef.current.active = false;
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
    if (wasClick && viewState === 'inspect') {
      returnToStreet();
    }
  };

  // Sketch pad handlers
  const getSketchPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * SKETCH_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * SKETCH_SIZE,
    };
  };

  const drawCharcoalStroke = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
    const half = SKETCH_SIZE / 2;
    ctx.save();
    ctx.strokeStyle = '#0b57d0';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const dx0 = x0 - half;
    const dy0 = y0 - half;
    const dx1 = x1 - half;
    const dy1 = y1 - half;
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(half + dx0 * c - dy0 * s, half + dx0 * s + dy0 * c);
      ctx.lineTo(half + dx1 * c - dy1 * s, half + dx1 * s + dy1 * c);
      ctx.stroke();
    }
    ctx.restore();
  };

  const handleSketchDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sketchCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getSketchPoint(e);
    lastSketchPtRef.current = pt;
    drawCharcoalStroke(ctx, pt.x, pt.y, pt.x + 0.2, pt.y + 0.2);
    setHasSketch(true);
    getAudio().brush(8);
  };

  const handleSketchMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!lastSketchPtRef.current || !sketchCanvasRef.current) return;
    const ctx = sketchCanvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getSketchPoint(e);
    const prev = lastSketchPtRef.current;
    drawCharcoalStroke(ctx, prev.x, prev.y, pt.x, pt.y);
    lastSketchPtRef.current = pt;
    getAudio().brush(Math.hypot(pt.x - prev.x, pt.y - prev.y));
  };

  const handleSavePostcard = () => {
    const link = document.createElement('a');
    const name = atSign ? 'Rua dos Azulejos' : activeBuilding.title;
    link.download = `lisboa-${name.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    link.href = atSign ? signPainted : activeBuilding.photoUrl;
    link.click();
    getAudio().haptic(5);
  };

  const sunClass =
    sunId === 'dawn'
      ? styles.sunDawn
      : sunId === 'noon'
        ? styles.sunNoon
        : sunId === 'dusk'
          ? styles.sunDusk
          : styles.sunGolden;

  const isInspectOrKiln = viewState === 'inspect' || viewState === 'kiln' || viewState === 'building';
  const isDockExpanded = viewState === 'inspect' || viewState === 'studio';
  const isWorking = viewState === 'crafting' || viewState === 'kiln' || viewState === 'building';

  const selectedStyleNames = selectedStyleIds
    .map(id => ERAS.find(e => e.id === id)?.name)
    .filter(Boolean)
    .join(' with ');
  const styleColors = selectedStyleIds.flatMap(id => ERAS.find(e => e.id === id)?.palette.map(swatch => swatch.hex) ?? []);
  const matchSwatch = `conic-gradient(${styleColors.map((hex, i) => `${hex} ${(i * 360) / styleColors.length}deg ${((i + 1) * 360) / styleColors.length}deg`).join(', ')})`;
  const motif = prompt.trim() || (hasSketch ? 'Your drawing' : 'A surprise');

  return (
    <div className={styles.root}>
      {/* CONTINUOUS PHOTOREALISTIC LISBON STREET (ALWAYS PRESENT — YOU NEVER LEAVE THE STREET) */}
      <div
        ref={streetRef}
        className={`${styles.streetViewport} ${sunClass} ${isInspectOrKiln ? styles.streetInspectFocus : ''}`}
        onScroll={handleStreetScroll}
        onPointerDown={handleStreetPointerDown}
        onPointerMove={handleStreetPointerMove}
        onPointerUp={handleStreetPointerUp}
        onPointerLeave={() => {
          handleStreetPointerUp();
          setReticleVisible(false);
        }}
      >
        <div ref={signRef} className={styles.houseSlot}>
          <StreetSign arriving={arrivingAtSign} />
          <div className={styles.partyWallJoint} aria-hidden="true">
            <div className={styles.downspoutPipe} />
            <span className={styles.pipeBracket} />
            <span className={styles.pipeBracket} />
            <span className={styles.pipeBracket} />
            <span className={styles.pipeBracket} />
            <span className={styles.pipeBracket} />
          </div>
        </div>
        {buildings.map(house => (
          <article
            key={house.id}
            ref={el => {
              if (el) houseRefs.current.set(house.id, el);
              else houseRefs.current.delete(house.id);
            }}
            className={styles.houseSlot}
          >
            <div className={styles.housePhotoFrame}>
              <img src={house.photoUrl} alt={`${house.title} — Lisbon`} className={styles.housePhoto} draggable={false} />
            </div>
            <button
              type="button"
              className={styles.houseHitButton}
              aria-label={`Inspect tile from ${house.title}`}
              onPointerEnter={() => {
                if (viewState === 'street') setReticleVisible(true);
              }}
              onPointerLeave={() => setReticleVisible(false)}
              onClick={() => {
                if (!streetDragRef.current.moved) {
                  inspectBuildingTile(house);
                }
              }}
            />
            <div className={styles.partyWallJoint} aria-hidden="true">
              <div className={styles.downspoutPipe} />
              <span className={styles.pipeBracket} />
              <span className={styles.pipeBracket} />
              <span className={styles.pipeBracket} />
              <span className={styles.pipeBracket} />
              <span className={styles.pipeBracket} />
            </div>
          </article>
        ))}

        {/* Sunlit Untiled Lisbon Townhouse Waiting to Be Tiled Right In Place */}
        <button
          ref={emptyLotRef}
          type="button"
          className={styles.emptyLot}
          onClick={() => openOnStreetComposer(activeBuilding.eraId)}
        >
          <img src={streetEmpty} alt="Untiled Lisbon townhouse ready for azulejos" className={styles.emptyLotPhoto} draggable={false} />
          <span className={`${styles.emptyLotPill} ${viewState !== 'street' ? styles.emptyLotPillHidden : ''}`}>
            <span className={styles.emptyLotSpark}>
              <SparkleGlyph />
            </span>
            <span>Tile this facade</span>
          </span>
        </button>
      </div>

      {/* Continuous Foreground Atmosphere: Dead-Level Calçada Sidewalk + Tram Wires + Sun Wash */}
      <div className={styles.sunWashOverlay} aria-hidden="true" />
      <div
        ref={groundRef}
        className={`${styles.sharedStreetGround} ${sunClass}`}
        style={{
          backgroundImage: `url(${calcadaStrip})`,
          opacity: isInspectOrKiln ? 0 : 1,
        }}
        aria-hidden="true"
      />
      <div className={styles.tramWireOverlay} style={{ opacity: isInspectOrKiln ? 0 : 1 }} aria-hidden="true">
        <svg ref={tramSvgRef} className={styles.tramWireSvg} viewBox="0 0 2400 260" preserveAspectRatio="none">
          <path d="M 0 38 Q 600 84 1200 44 T 2400 40" fill="none" stroke="rgba(18, 16, 15, 0.34)" strokeWidth="1.4" />
          <path d="M 0 64 Q 600 108 1200 68 T 2400 62" fill="none" stroke="rgba(18, 16, 15, 0.22)" strokeWidth="1.0" />
        </svg>
      </div>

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

      {/* 3D FLOATING CERAMIC TILE LAYER (Centered Above Bottom Dock During Inspect, 1020C Kiln & Act 3 Building) */}
      <canvas
        ref={glCanvasRef}
        className={`${styles.glLayer} ${!isInspectOrKiln ? styles.glLayerHidden : ''}`}
        onPointerDown={handleGlPointerDown}
        onPointerMove={handleGlPointerMove}
        onPointerUp={handleGlPointerUp}
      />

      {/* ONE PERSISTENT MORPHING BOTTOM M3 DOCK (Stroll <-> Inspect <-> Create <-> Status) */}
      <div className={styles.dockAnchor}>
        {/* Floating Charcoal Sketch Popover (Only When Toggled Inside Create) */}
        {viewState === 'studio' && showSketchPad && (
          <div className={styles.sketchPopover}>
            <div className={styles.canvasStage}>
              <canvas
                ref={sketchCanvasRef}
                width={SKETCH_SIZE}
                height={SKETCH_SIZE}
                className={styles.paintCanvas}
                onPointerDown={handleSketchDown}
                onPointerMove={handleSketchMove}
                onPointerUp={() => {
                  lastSketchPtRef.current = null;
                  sketchRef.current = sketchCanvasRef.current?.toDataURL('image/png') ?? null;
                }}
                onPointerCancel={() => {
                  lastSketchPtRef.current = null;
                }}
              />
              <svg className={styles.guideOverlay} viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(11,87,208,0.18)" strokeWidth="0.4" strokeDasharray="2 2" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(11,87,208,0.18)" strokeWidth="0.4" strokeDasharray="2 2" />
              </svg>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>Draw your motif</span>
              <button type="button" className={styles.tonalBtn} style={{ height: 28, padding: '0 10px', fontSize: 12 }} onClick={clearSketch}>
                Clear
              </button>
            </div>
          </div>
        )}

        {viewState === 'street' && saveError && (
          <p role="alert" className={styles.errorNote}>
            {saveError}
          </p>
        )}

        <div
          key={isWorking ? 'working' : viewState}
          className={`${styles.dockSurface} ${isDockExpanded ? styles.dockSurfaceExpanded : ''}`}
        >
          {/* STATE 1: STROLL BAR */}
          {viewState === 'street' && (
            <nav className={styles.strollBar} aria-label="Houses on the street">
              {buildings.map(house => {
                const isActive = !atSign && activeBuildingId === house.id;
                return (
                  <button
                    key={house.id}
                    type="button"
                    className={`${styles.houseNavBtn} ${isActive ? styles.houseNavBtnActive : ''}`}
                    onClick={() => scrollToBuilding(house.id)}
                    title={`${house.title} (${house.period})`}
                    aria-label={`${house.title} (${house.period})`}
                  >
                    <span className={styles.houseThumbWrap}>
                      <img src={house.tileUrl ?? house.photoUrl} alt="" className={styles.houseThumb} />
                      {house.isRemix && (
                        <span className={styles.remixSparkBadge} aria-hidden="true">
                          <svg width="7" height="7" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
                          </svg>
                        </span>
                      )}
                    </span>
                    {isActive && (
                      <span className={styles.houseNavMeta}>
                        <span className={styles.houseNavName}>{house.title}</span>
                        <span className={styles.houseNavYear}>
                          {house.isRemix ? (house.creatorName ? `by ${house.creatorName}` : 'Remix') : house.period}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                className={styles.addHouseInlineBtn}
                onClick={() => openOnStreetComposer(activeBuilding.eraId)}
              >
                <SparkleGlyph />
                <span>Add House</span>
              </button>

              <span className={styles.dockDivider} aria-hidden="true" />

              <button
                type="button"
                className={styles.dockIconBtn}
                onClick={cycleSun}
                aria-label={`Light: ${SUN_PRESETS.find(s => s.id === sunId)?.label ?? 'Golden Hour'}`}
                title={`Light: ${SUN_PRESETS.find(s => s.id === sunId)?.label ?? 'Golden Hour'}`}
              >
                <SunGlyph id={sunId} />
              </button>

              <div
                className={styles.soundControlWrap}
                onMouseEnter={() => setShowVolume(true)}
                onMouseLeave={e => {
                  // A drag that strays off the slider keeps it open until the button is let go (onPointerUp).
                  if (!e.buttons) setShowVolume(false);
                }}
                onFocus={() => setShowVolume(true)}
                onBlur={e => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setShowVolume(false);
                }}
              >
                <button
                  type="button"
                  className={styles.dockIconBtn}
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    getAudio().setMuted(next);
                  }}
                  aria-label={muted ? 'Unmute Lisbon soundscape' : 'Mute Lisbon soundscape'}
                  title={muted ? 'Unmute sound' : 'Mute sound (hover for volume)'}
                >
                  {muted || volume === 0 ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 5 6 9H2v6h4l5 4V5z" />
                      <line x1="23" y1="9" x2="17" y2="15" />
                      <line x1="17" y1="9" x2="23" y2="15" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 5 6 9H2v6h4l5 4V5z" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    </svg>
                  )}
                </button>

                {showVolume && (
                  <div className={styles.volumePopover}>
                    <input
                      type="range"
                      min={0}
                      max={1}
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
                      className={styles.volumeSlider}
                      aria-label="Soundscape volume"
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                className={styles.dockIconBtn}
                onClick={handleSavePostcard}
                aria-label="Save postcard"
                title="Save postcard"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
            </nav>
          )}

          {/* STATE 2: INSPECT SHEET (Anchored Cleanly Below the Centered Floating 3D Tile) */}
          {viewState === 'inspect' && (
            <div className={styles.inspectInner}>
              <div className={styles.inspectHeader}>
                <div className={styles.inspectTitleGroup}>
                  <h2 className={styles.inspectTitle}>{activeBuilding.title}</h2>
                  <span className={`${styles.originBadge} ${activeBuilding.isRemix ? styles.originBadgeRemix : ''}`}>
                    {activeBuilding.isRemix ? (
                      <>
                        <SparkleGlyph />
                        <span>
                          New remix{activeBuilding.inspiredBy ? ` · Inspired by ${activeBuilding.inspiredBy}` : ''}
                          {activeBuilding.creatorName ? ` · by ${activeBuilding.creatorName}` : ''}
                        </span>
                      </>
                    ) : (
                      <span>{activeBuilding.period}</span>
                    )}
                  </span>
                </div>
                <button type="button" className={styles.closeBtn} onClick={returnToStreet} aria-label="Back to street">
                  ×
                </button>
              </div>

              <p className={styles.inspectMeaning}>{activeBuilding.meaning}</p>

              <div className={styles.inspectFooter}>
                <div
                  className={styles.pigmentStrip}
                  onMouseLeave={() => setHoveredMineral(null)}
                >
                  {activeBuilding.palette.map(swatch => (
                    <button
                      key={swatch.name}
                      type="button"
                      className={styles.pigmentDotBtn}
                      style={{ backgroundColor: swatch.hex }}
                      onMouseEnter={() => setHoveredMineral(swatch.mineral)}
                      onFocus={() => setHoveredMineral(swatch.mineral)}
                      onClick={() => setHoveredMineral(swatch.mineral)}
                      aria-label={swatch.mineral}
                      title={swatch.mineral}
                    />
                  ))}
                  {hoveredMineral && <span className={styles.pigmentLabel}>{hoveredMineral}</span>}
                </div>

                <div className={styles.actionGroup}>
                  <button
                    type="button"
                    className={`${styles.tonalBtn} ${inspectGrid === 2 ? styles.tonalBtnActive : ''}`}
                    onClick={() => {
                      const next: 1 | 2 = inspectGrid === 1 ? 2 : 1;
                      setInspectGrid(next);
                      engineRef.current?.setInspectGrid(next);
                      getAudio().haptic(5);
                    }}
                  >
                    {inspectGrid === 1 ? '2×2' : '1×1'}
                  </button>
                  <button
                    type="button"
                    className={`${styles.tonalBtn} ${showSymmetry ? styles.tonalBtnActive : ''}`}
                    onClick={() => {
                      const next = !showSymmetry;
                      setShowSymmetry(next);
                      engineRef.current?.setShowSymmetry(next);
                      getAudio().haptic(5);
                    }}
                  >
                    Axes
                  </button>
                  <button
                    type="button"
                    className={styles.filledBtn}
                    onClick={() => openOnStreetComposer(activeBuilding.eraId)}
                  >
                    <SparkleGlyph />
                    <span>Remix on Street</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STATE 3: ADD A HOUSE — pick a tradition, say what's on the tile, choose its colors */}
          {viewState === 'studio' && (
            <form
              className={styles.maker}
              onSubmit={e => {
                e.preventDefault();
                void handleBuildOnStreet();
              }}
            >
              <div className={styles.makerHeader}>
                <h2 className={styles.inspectTitle}>Add a house</h2>
                <button type="button" className={styles.closeBtn} onClick={returnToStreet} aria-label="Close">
                  ×
                </button>
              </div>

              <div className={styles.makerRow} role="group" aria-labelledby="maker-tradition">
                <div className={styles.makerLabel}>
                  <span id="maker-tradition">Tradition</span>
                  <button type="button" className={styles.blendToggle} aria-pressed={blending} onClick={toggleBlending}>
                    {blending ? 'Use one' : 'Blend two'}
                  </button>
                </div>
                <div className={styles.traditionRow}>
                  {ERAS.map(era => (
                    <button
                      key={era.id}
                      type="button"
                      className={styles.tradition}
                      onClick={() => pickStyle(era.id)}
                      title={era.period}
                      aria-pressed={selectedStyleIds.includes(era.id)}
                    >
                      <img src={SEED_TILES[era.id]} alt="" draggable={false} />
                      <span>{era.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.makerRow}>
                <label className={styles.makerLabel} htmlFor="maker-motif">
                  What’s on it
                </label>
                <div className={styles.makerField}>
                  <div className={styles.composerInputRow}>
                    <input
                      id="maker-motif"
                      type="text"
                      className={styles.composerInput}
                      value={prompt}
                      onChange={e => setPrompt(e.target.value)}
                      placeholder="Anything you like, or leave it to chance"
                      maxLength={400}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className={`${styles.tonalBtn} ${showSketchPad || hasSketch ? styles.tonalBtnActive : ''}`}
                      onClick={() => {
                        setShowSketchPad(open => !open);
                        getAudio().haptic(5);
                      }}
                      aria-expanded={showSketchPad}
                    >
                      {showSketchPad ? 'Done drawing' : hasSketch ? 'Edit drawing' : 'Draw it'}
                    </button>
                  </div>
                  <div className={styles.ideas}>
                    <span>Try</span>
                    {SPARK_IDEAS.map(idea => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => {
                          setPrompt(idea);
                          getAudio().haptic(5);
                        }}
                      >
                        {idea}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.makerRow} role="group" aria-labelledby="maker-colors">
                <span className={styles.makerLabel} id="maker-colors">
                  Colors
                </span>
                <div className={styles.colorRow}>
                  {PALETTE_MOODS.map(mood => (
                    <button
                      key={mood.id}
                      type="button"
                      className={styles.colorChip}
                      onClick={() => {
                        setPaletteMood(mood.id);
                        getAudio().haptic(5);
                      }}
                      aria-pressed={paletteMood === mood.id}
                    >
                      <span className={styles.colorDot} style={{ background: mood.bg ?? matchSwatch }} />
                      {mood.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.makerFooter}>
                <p className={styles.makerSummary}>
                  <strong>{motif}</strong> in {selectedStyleNames}
                </p>
                <button type="submit" className={styles.filledBtn}>
                  <SparkleGlyph />
                  <span>Build House</span>
                </button>
              </div>

              {genError && (
                <p role="alert" className={styles.errorNote}>
                  {genError}
                </p>
              )}
            </form>
          )}

          {/* STATE 4: CONTINUOUS 3-ACT GLAZE PROGRESS BAR (NO BLINKING DOTS) */}
          {isWorking && (
            <div className={styles.craftProgressCard}>
              <div className={styles.craftProgressTop} role="status">
                <span className={styles.craftProgressLabel}>
                  {viewState === 'crafting'
                    ? '1 of 3 · Painting your tile'
                    : viewState === 'kiln'
                      ? '2 of 3 · Firing in the kiln'
                      : '3 of 3 · Laying tiles onto the facade'}
                </span>
                {pendingPreview?.title && (
                  <span className={styles.craftProgressTitle}>{pendingPreview.title}</span>
                )}
              </div>
              <div className={styles.craftProgressTrack}>
                <div
                  className={`${styles.craftProgressFill} ${viewState === 'kiln' ? styles.craftProgressFillKiln : ''}`}
                  style={{ width: `${Math.min(100, Math.round(buildProgress))}%` }}
                />
              </div>
              <label className={styles.signField}>
                Sign your house
                <input
                  type="text"
                  value={creatorName}
                  onChange={e => setCreatorName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                  placeholder="Your name, if you like"
                  maxLength={28}
                  autoComplete="off"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
