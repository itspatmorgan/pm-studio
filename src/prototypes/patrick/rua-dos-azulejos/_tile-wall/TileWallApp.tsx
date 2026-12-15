import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// The 3D tile wall, between Restoration and Street, as it stood before the street replaced it. Kept as it was: this
// folder has its own copy of the 3D engine, textures, eras and sound, so work on Street doesn't change it. It shares the
// drawn patterns in `_data/azulejos.ts` with Restoration, and `_functions/tile.ts` with Street.
import { callFunction } from '@module/functions';
import type { PigmentSwatch } from '../_data/azulejos';
import type tile from '../_functions/tile';
import meta from '../meta.json';
import { ERAS, SUN_PRESETS, type EraStory, type SunPreset } from './eras';
import { ConservationAudio } from './sound';
import { buildNormalMapFromPaintCanvas } from './tileTextures';
import { WebGLFacadeEngine, type EngineMode } from './webglFacadeEngine';
import styles from './TileWallApp.module.css';

type ReliefMode = 'majolica' | 'aresta';

interface GeneratedCreation {
  id: string;
  title: string;
  curatorNote: string;
  palette: PigmentSwatch[];
  eraLabel: string;
  reliefMode: ReliefMode;
  thumbUrl: string;
  canvas: HTMLCanvasElement;
}

interface TileWallAppProps {
  initialEraId?: string | null;
}

const TILE_SIZE = 512;
const SKETCH_SIZE = 320;

const SPARK_IDEAS = [
  'Rain on the Tagus',
  'Fig leaves & swallows',
  'Lisbon tram at dusk',
  'Ocean tide geometry',
];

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
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
    </svg>
  );
}

export function TileWallApp({ initialEraId }: TileWallAppProps) {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<WebGLFacadeEngine | null>(null);
  const audioRef = useRef<ConservationAudio | null>(null);

  // Optional charcoal gesture sketch canvas
  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSketchPtRef = useRef<{ x: number; y: number } | null>(null);

  // Pointer drag tracking on 3D canvas
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; lastX: number; lastY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  const initialEra = useMemo(
    () => ERAS.find(e => e.id === initialEraId) ?? ERAS[1],
    [initialEraId],
  );

  // Opening arrival bloom: let the sunlit 3D Lisbon glide breathe for 650ms before controls bloom in
  const [controlsReady, setControlsReady] = useState(false);
  const [mode, setMode] = useState<EngineMode>('wall');
  const [activeId, setActiveId] = useState<string>(initialEra.id);
  const [lastEraId, setLastEraId] = useState<string>(initialEra.id);
  const [sunId, setSunId] = useState<SunPreset['id']>('golden');
  const [muted, setMuted] = useState(false);
  const [hoveringTile, setHoveringTile] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Inspect state
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [activePigmentName, setActivePigmentName] = useState<string | null>(null);

  // Session creations gallery + AI Co-Creation Studio state
  const [creations, setCreations] = useState<GeneratedCreation[]>([]);
  const [revealTitleId, setRevealTitleId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [primaryEraId, setPrimaryEraId] = useState<string>(initialEra.id);
  const [fusionEraId, setFusionEraId] = useState<string>('');
  const [reliefMode, setReliefMode] = useState<ReliefMode>('majolica');
  const [showSketchPad, setShowSketchPad] = useState<boolean>(false);
  const [hasSketch, setHasSketch] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  const activeCreation = useMemo(
    () => creations.find(c => c.id === activeId) ?? null,
    [creations, activeId],
  );

  const activeEra: EraStory = useMemo(
    () => ERAS.find(e => e.id === (activeCreation ? lastEraId : activeId)) ?? ERAS[1],
    [activeCreation, activeId, lastEraId],
  );

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new ConservationAudio();
    }
    return audioRef.current;
  }, []);

  // Gentle opening bloom timer
  useEffect(() => {
    const t = window.setTimeout(() => setControlsReady(true), 650);
    return () => window.clearTimeout(t);
  }, []);

  // Initialize WebGL2 3D architectural facade engine
  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    const sun = SUN_PRESETS.find(s => s.id === 'golden') ?? SUN_PRESETS[2];
    try {
      const engine = new WebGLFacadeEngine(canvas, initialEra.id, sun);
      engineRef.current = engine;
      const onResize = () => engine.resize();
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to start 3D WebGL2 renderer.');
      return undefined;
    }
  }, [initialEra.id]);

  // Clear sketch canvas when opened
  const clearSketch = useCallback(() => {
    const c = sketchCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(0, 0, SKETCH_SIZE, SKETCH_SIZE);
    setHasSketch(false);
  }, []);

  useEffect(() => {
    if (showSketchPad && sketchCanvasRef.current && !hasSketch) {
      clearSketch();
    }
  }, [showSketchPad, hasSketch, clearSketch]);

  const selectEraOrCreation = useCallback(
    (targetId: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      setRevealTitleId(null);

      const creation = creations.find(c => c.id === targetId);
      if (creation) {
        const normal = buildNormalMapFromPaintCanvas(creation.canvas, creation.reliefMode);
        setActiveId(creation.id);
        setActivePigmentName(null);
        engine.setCustomMode(creation.canvas, normal, true, true);
        getAudio().playTileFlipWave();
        return;
      }

      const era = ERAS.find(e => e.id === targetId);
      if (!era) return;
      setActiveId(era.id);
      setLastEraId(era.id);
      setActivePigmentName(null);
      engine.setEra(era, true);
      getAudio().playTileFlipWave();
    },
    [creations, getAudio],
  );

  const selectSun = useCallback(
    (preset: SunPreset) => {
      setSunId(preset.id);
      engineRef.current?.setSunPreset(preset);
      getAudio().playTap();
    },
    [getAudio],
  );

  const openAtelier = useCallback(
    (seedEraId?: string) => {
      setMode('atelier');
      setShowSymmetry(false);
      setRevealTitleId(null);
      setGenError(null);
      if (seedEraId && ERAS.some(e => e.id === seedEraId)) {
        setPrimaryEraId(seedEraId);
      }
      engineRef.current?.setMode('atelier');
      getAudio().playTilePull();
    },
    [getAudio],
  );

  const returnToWall = useCallback(() => {
    setMode('wall');
    setShowSymmetry(false);
    setActivePigmentName(null);
    engineRef.current?.setMode('wall');
    engineRef.current?.setShowSymmetry(false);
    getAudio().playTileReturn();
  }, [getAudio]);

  // Seamless Generate & Fire choreography:
  // Collapse sheet -> living breathing wave on the 3D wall -> Nano Banana 3 returns ->
  // 3D flip to raw bisque -> diagonal 1020C kiln vitrification wave -> architectural pullback + title reveal!
  const handleGenerateAndFire = async () => {
    if (mode === 'crafting' || mode === 'kiln') return;
    const engine = engineRef.current;
    setGenError(null);
    setRevealTitleId(null);

    const sketchDataUrl =
      showSketchPad && hasSketch && sketchCanvasRef.current
        ? sketchCanvasRef.current.toDataURL('image/png')
        : null;

    // Immediately collapse the sheet so the sunlit 3D facade breathes alive while Gemini synthesizes!
    setMode('crafting');
    engine?.setMode('crafting');
    getAudio().playTap();

    try {
      const data = await callFunction<typeof tile>(meta, 'tile', {
        prompt: prompt.trim(),
        primaryEraId,
        fusionEraId: fusionEraId || null,
        reliefMode,
        // Street's later choices, which the wall didn't offer: the tradition's own colors, and no maker's name.
        paletteMood: 'match',
        creatorName: '',
        sketchDataUrl,
      });

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Failed to decode generated ceramic texture.'));
        el.src = data.imageDataUrl;
      });

      const tileCanvas = document.createElement('canvas');
      tileCanvas.width = TILE_SIZE;
      tileCanvas.height = TILE_SIZE;
      const gctx = tileCanvas.getContext('2d');
      if (gctx) {
        const s = Math.min(img.width, img.height);
        const sx = (img.width - s) / 2;
        const sy = (img.height - s) / 2;
        gctx.drawImage(img, sx, sy, s, s, 0, 0, TILE_SIZE, TILE_SIZE);
      }

      const normalCanvas = buildNormalMapFromPaintCanvas(tileCanvas, reliefMode);
      const pEra = ERAS.find(e => e.id === primaryEraId);
      const fEra = fusionEraId ? ERAS.find(e => e.id === fusionEraId) : null;
      const eraLabel = fEra && pEra ? `${pEra.yearLabel} × ${fEra.yearLabel}` : pEra?.yearLabel ?? 'Lisboa';
      const newId = `custom-${Date.now()}`;

      const created: GeneratedCreation = {
        id: newId,
        title: data.title || 'Azulejo de Lisboa',
        curatorNote: data.curatorNote || 'Hand-glazed in mineral oxides on warm tin-glazed clay.',
        palette: Array.isArray(data.palette) ? data.palette : activeEra.facade.palette,
        eraLabel,
        reliefMode,
        thumbUrl: tileCanvas.toDataURL('image/jpeg', 0.72),
        canvas: tileCanvas,
      };

      setCreations(prev => [...prev.slice(-4), created]);
      setActiveId(newId);

      if (engine) {
        // Flip every tile to raw matte bisque clay, then sweep the diagonal 1020C kiln vitrification front!
        engine.setCustomMode(tileCanvas, normalCanvas, false, true);
        setMode('kiln');
        getAudio().playKilnFire();
        engine.triggerKilnFire(() => {
          setMode('wall');
          setRevealTitleId(newId);
        });
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Generation failed.');
      setMode('atelier');
      engine?.setMode('atelier');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (mode === 'inspect' || mode === 'atelier')) {
        returnToWall();
      } else if (mode === 'wall' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const ids = [...ERAS.map(er => er.id), ...creations.map(c => c.id)];
        const idx = ids.indexOf(activeId);
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
        selectEraOrCreation(ids[nextIdx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, creations, mode, returnToWall, selectEraOrCreation]);

  // ============================================================================
  // 3D Viewport Pointer Handlers
  // ============================================================================

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    engine.setPointerNormalized(nx, ny);

    if (mode === 'wall' && !dragRef.current.active) {
      const hit = engine.pickTileAtClientPoint(e.clientX, e.clientY);
      setHoveringTile(Boolean(hit));
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    if (Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 6) {
      dragRef.current.moved = true;
    }
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    engine.orbitBy(dx, dy);
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const wasClick = dragRef.current.active && !dragRef.current.moved;
    dragRef.current.active = false;
    if (!wasClick || !engine) return;

    if (mode === 'wall') {
      const hit = engine.pickTileAtClientPoint(e.clientX, e.clientY);
      if (hit) {
        setRevealTitleId(null);
        setMode('inspect');
        engine.setMode('inspect', hit.index);
        getAudio().playTilePull();
      }
    } else if (mode === 'inspect') {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      if (nx > 0.65 || nx < 0.08) {
        returnToWall();
      }
    }
  };

  const handleViewportWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (mode === 'wall') {
      engineRef.current?.zoomBy(e.deltaY);
    }
  };

  // ============================================================================
  // Charcoal Gesture Seed Handlers
  // ============================================================================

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
    ctx.lineWidth = 7;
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
    getAudio().playGlazeStroke(8);
  };

  const handleSketchMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!lastSketchPtRef.current || !sketchCanvasRef.current) return;
    const ctx = sketchCanvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getSketchPoint(e);
    const prev = lastSketchPtRef.current;
    drawCharcoalStroke(ctx, prev.x, prev.y, pt.x, pt.y);
    lastSketchPtRef.current = pt;
    getAudio().playGlazeStroke(Math.hypot(pt.x - prev.x, pt.y - prev.y));
  };

  const handleSketchUp = () => {
    lastSketchPtRef.current = null;
  };

  const handleSaveFacadePng = () => {
    const dataUrl = engineRef.current?.capturePngDataUrl();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `azulejo-${activeCreation ? activeCreation.title.toLowerCase().replace(/\s+/g, '-') : activeId}.png`;
    link.href = dataUrl;
    link.click();
    getAudio().playTap();
  };

  const inspectPalette = activeCreation ? activeCreation.palette : activeEra.facade.palette;
  const revealedCreation = revealTitleId ? creations.find(c => c.id === revealTitleId) : null;

  return (
    <div className={styles.root}>
      {/* Full-Bleed 3D Living Lisbon Facade */}
      <canvas
        ref={glCanvasRef}
        className={`${styles.viewport} ${hoveringTile && mode === 'wall' ? styles.viewportPointer : ''}`}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onWheel={handleViewportWheel}
      />

      {webglError && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            padding: 32,
            background: '#ffffff',
            color: '#1f1f1f',
            zIndex: 40,
          }}
        >
          <p>{webglError}</p>
        </div>
      )}

      {/* Top-Right Sun & Audio Controls (Bloom in smoothly after opening glide) */}
      <div className={`${styles.topRight} ${!controlsReady ? styles.introHiddenTop : ''}`}>
        <div className={styles.sunPill} role="group" aria-label="Time of day">
          {SUN_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              className={`${styles.sunIconBtn} ${sunId === preset.id ? styles.sunIconBtnActive : ''}`}
              onClick={() => selectSun(preset)}
              aria-label={preset.label}
              title={preset.label}
            >
              <SunGlyph id={preset.id} />
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.circleBtn}
          onClick={() => {
            const next = !muted;
            setMuted(next);
            getAudio().setMuted(next);
          }}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? (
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
      </div>

      {/* Seamless Floating Status Pill During Gemini Synthesis & 1020C Kiln Wave */}
      {(mode === 'crafting' || mode === 'kiln') && (
        <div className={styles.statusPill} role="status" aria-live="polite">
          <span className={`${styles.statusPulse} ${mode === 'kiln' ? styles.statusPulseKiln : ''}`} />
          <span>{mode === 'crafting' ? 'Crafting with Gemini' : 'Firing at 1020°C'}</span>
        </div>
      )}

      {/* Subtle Clickable Title Chip After Firing (Opens Curator Placard) */}
      {mode === 'wall' && revealedCreation && activeId === revealedCreation.id && (
        <button
          type="button"
          className={styles.revealChip}
          onClick={() => {
            setRevealTitleId(null);
            setMode('inspect');
            engineRef.current?.setMode('inspect');
            getAudio().playTilePull();
          }}
        >
          <span>{revealedCreation.title}</span>
        </button>
      )}

      {/* Bottom M3 Floating Toolbar + Session Creations + Extended FAB */}
      <div className={`${styles.bottomDock} ${mode !== 'wall' || !controlsReady ? styles.bottomDockHidden : ''}`}>
        <nav className={styles.timelinePill} aria-label="Centuries and creations">
          {ERAS.map(era => (
            <button
              key={era.id}
              type="button"
              className={`${styles.eraBtn} ${activeId === era.id ? styles.eraBtnActive : ''}`}
              onClick={() => selectEraOrCreation(era.id)}
              title={`${era.title} (${era.yearLabel})`}
            >
              <span className={styles.eraDot} style={{ backgroundColor: era.accentHex }} />
              <span>{era.yearLabel}</span>
            </button>
          ))}
          {creations.map(item => (
            <button
              key={item.id}
              type="button"
              className={`${styles.eraBtn} ${activeId === item.id ? styles.eraBtnActive : ''}`}
              onClick={() => selectEraOrCreation(item.id)}
              title={item.title}
            >
              <img src={item.thumbUrl} alt="" className={styles.creationThumb} />
              <span>{creations.length === 1 ? 'Yours' : item.title.split(' ')[0]}</span>
            </button>
          ))}
        </nav>

        <button type="button" className={styles.createBtn} onClick={() => openAtelier(activeEra.id)}>
          <SparkleGlyph />
          <span>Create</span>
        </button>

        {activeCreation && (
          <button
            type="button"
            className={styles.circleBtn}
            style={{ pointerEvents: 'auto' }}
            onClick={handleSaveFacadePng}
            aria-label="Save facade image"
            title="Save PNG"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
        )}
      </div>

      {/* Tile Inspection M3 Side Sheet */}
      {mode === 'inspect' && (
        <aside className={styles.inspectCard} aria-label="Tile details">
          <div className={styles.cardTop}>
            <div>
              <div className={styles.cardMeta}>
                {activeCreation
                  ? `${activeCreation.eraLabel} · Crafted with Gemini`
                  : `${activeEra.yearLabel} · ${activeEra.place.split('·')[0].trim()}`}
              </div>
              <h2 className={styles.cardTitle}>
                {activeCreation ? activeCreation.title : activeEra.title}
              </h2>
            </div>
            <button type="button" className={styles.closeBtn} onClick={returnToWall} aria-label="Close">
              ×
            </button>
          </div>

          <p className={styles.cardMeaning}>
            {activeCreation ? activeCreation.curatorNote : activeEra.meaning}
          </p>

          <div className={styles.pigmentBar}>
            {inspectPalette.map(swatch => (
              <button
                key={swatch.name}
                type="button"
                className={styles.pigmentDotBtn}
                style={{ backgroundColor: swatch.hex }}
                onMouseEnter={() => setActivePigmentName(`${swatch.name} · ${swatch.mineral}`)}
                onFocus={() => setActivePigmentName(`${swatch.name} · ${swatch.mineral}`)}
                onClick={() => setActivePigmentName(`${swatch.name} · ${swatch.mineral}`)}
                aria-label={`${swatch.name} (${swatch.mineral})`}
                title={`${swatch.name} · ${swatch.mineral}`}
              />
            ))}
            <span className={styles.pigmentLabel}>
              {activePigmentName ?? inspectPalette[0]?.name}
            </span>
          </div>

          <div className={styles.cardActions}>
            <button
              type="button"
              className={`${styles.tonalBtn} ${showSymmetry ? styles.tonalBtnActive : ''}`}
              onClick={() => {
                const next = !showSymmetry;
                setShowSymmetry(next);
                engineRef.current?.setShowSymmetry(next);
                getAudio().playTap();
              }}
            >
              Axes
            </button>

            <button
              type="button"
              className={styles.tonalBtn}
              onClick={() => {
                engineRef.current?.flipInspectedTile();
                getAudio().playTap();
              }}
            >
              Flip
            </button>

            <button
              type="button"
              className={styles.filledBtn}
              onClick={() => openAtelier(activeEra.id)}
            >
              Remix
            </button>
          </div>
        </aside>
      )}

      {/* AI Co-Creation Studio (Gemini Nano Banana 3 + Era Fusion + Gesture Seed) */}
      {mode === 'atelier' && (
        <aside className={styles.atelierCard} aria-label="Tile studio">
          <div className={styles.atelierHeader}>
            <h2 className={styles.atelierTitle}>Create an Azulejo</h2>
            <button type="button" className={styles.closeBtn} onClick={returnToWall} aria-label="Close">
              ×
            </button>
          </div>

          <textarea
            className={styles.promptField}
            rows={2}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe a motif, place, or memory…"
          />

          <div className={styles.sparkChips}>
            {SPARK_IDEAS.map(idea => (
              <button
                key={idea}
                type="button"
                className={styles.sparkChip}
                onClick={() => {
                  setPrompt(idea);
                  getAudio().playTap();
                }}
              >
                {idea}
              </button>
            ))}
          </div>

          <div className={styles.fusionRow}>
            <select
              className={styles.eraSelect}
              value={primaryEraId}
              onChange={e => setPrimaryEraId(e.target.value)}
              aria-label="Primary century"
            >
              {ERAS.map(era => (
                <option key={era.id} value={era.id}>
                  {era.yearLabel} · {era.facade.shortName}
                </option>
              ))}
            </select>

            <span className={styles.fusionCross}>×</span>

            <select
              className={styles.eraSelect}
              value={fusionEraId}
              onChange={e => setFusionEraId(e.target.value)}
              aria-label="Fuse with second century"
            >
              <option value="">Pure era</option>
              {ERAS.filter(e => e.id !== primaryEraId).map(era => (
                <option key={era.id} value={era.id}>
                  {era.yearLabel} · {era.facade.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.toolRow}>
            <div className={styles.segmented} role="group" aria-label="Glaze surface">
              <button
                type="button"
                className={`${styles.segBtn} ${reliefMode === 'majolica' ? styles.segBtnActive : ''}`}
                onClick={() => {
                  setReliefMode('majolica');
                  getAudio().playTap();
                }}
              >
                Tin Glaze
              </button>
              <button
                type="button"
                className={`${styles.segBtn} ${reliefMode === 'aresta' ? styles.segBtnActive : ''}`}
                onClick={() => {
                  setReliefMode('aresta');
                  getAudio().playTap();
                }}
              >
                Molded Relief
              </button>
            </div>

            <button
              type="button"
              className={`${styles.miniIconBtn} ${showSketchPad ? styles.miniIconBtnActive : ''}`}
              onClick={() => {
                setShowSketchPad(s => !s);
                getAudio().playTap();
              }}
            >
              {showSketchPad ? 'Hide Sketch' : 'Sketch Seed'}
            </button>
          </div>

          {showSketchPad && (
            <>
              <div className={styles.canvasStage}>
                <canvas
                  ref={sketchCanvasRef}
                  width={SKETCH_SIZE}
                  height={SKETCH_SIZE}
                  className={styles.paintCanvas}
                  onPointerDown={handleSketchDown}
                  onPointerMove={handleSketchMove}
                  onPointerUp={handleSketchUp}
                  onPointerCancel={handleSketchUp}
                />
                <svg className={styles.guideOverlay} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(11,87,208,0.18)" strokeWidth="0.4" strokeDasharray="2 2" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(11,87,208,0.18)" strokeWidth="0.4" strokeDasharray="2 2" />
                </svg>
              </div>
              {hasSketch && (
                <div className={styles.toolRow}>
                  <button type="button" className={styles.miniIconBtn} onClick={clearSketch}>
                    Clear Sketch
                  </button>
                </div>
              )}
            </>
          )}

          {genError && <p className={styles.errorNote}>{genError}</p>}

          <button type="button" className={styles.fireBtn} onClick={handleGenerateAndFire}>
            <SparkleGlyph />
            <span>Generate &amp; Fire</span>
          </button>
        </aside>
      )}
    </div>
  );
}
