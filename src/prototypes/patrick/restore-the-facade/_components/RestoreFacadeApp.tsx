import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from '@module/prototypes';
import {
  LISBON_FACADES,
  generateWeatheringLayers,
  renderCleanFacadeWall,
  type FacadePasteUp,
  type FacadeSpec,
} from '../_data/azulejos';
import { ConservationAudio } from '../_lib/sound';
import {
  ArrowRightIcon,
  AtlasIcon,
  BrushIcon,
  CheckIcon,
  PeelIcon,
  PhoneIcon,
  ResetIcon,
  SoundOffIcon,
  SoundOnIcon,
  SparkleIcon,
  SpongeIcon,
  TrowelIcon,
} from './Icons';
import { KeepsakeReveal, type SessionStats } from './KeepsakeReveal';
import { TilePainterModal } from './TilePainterModal';
import styles from './RestoreFacade.module.css';

type Stage = 'clean' | 'mend' | 'decide' | 'reveal';
type CleanTool = 'brush' | 'sponge';
type PasteDecision = 'pending' | 'peeled' | 'kept';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  kind: 'dust' | 'droplet' | 'sparkle';
  color: string;
}

// 2× Retina-crisp backing resolution matching the 6×7 tile grid (aspect 6:7)
const WALL_W = 720;
const WALL_H = 840;
const LIGHT_ANGLE = -Math.PI * 0.72; // Late-afternoon Lisbon sun from upper-left

interface RestoreFacadeAppProps {
  initialFacadeId?: string | null;
}

export function RestoreFacadeApp({ initialFacadeId }: RestoreFacadeAppProps) {
  const initialIndex = useMemo(() => {
    if (!initialFacadeId) return 0;
    const idx = LISBON_FACADES.findIndex(f => f.id === initialFacadeId);
    return idx >= 0 ? idx : 0;
  }, [initialFacadeId]);

  const [facadeIndex, setFacadeIndex] = useState(initialIndex);
  const facade: FacadeSpec = LISBON_FACADES[facadeIndex] ?? LISBON_FACADES[0];

  const [stage, setStage] = useState<Stage>('clean');
  const [cleanTool, setCleanTool] = useState<CleanTool>('brush');
  const [muted, setMuted] = useState(false);
  const [phonePreview, setPhonePreview] = useState(true);

  // Restoration telemetry (real numbers, never invented)
  const [cleanPct, setCleanPct] = useState(0);
  const [sootPct, setSootPct] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [mendedCracks, setMendedCracks] = useState<Record<string, boolean>>({});
  const [tileRepainted, setTileRepainted] = useState(false);
  const [tileRepaintNote, setTileRepaintNote] = useState('');
  const [showTilePainter, setShowTilePainter] = useState(false);
  const [pasteDecisions, setPasteDecisions] = useState<Record<string, PasteDecision>>({});
  const [selectedPasteId, setSelectedPasteId] = useState<string | null>(null);
  const [hasTouchedWall, setHasTouchedWall] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState<string | null>(null);

  // Keepsake & timelapse snapshots
  const [beforeDataUrl, setBeforeDataUrl] = useState('');
  const [afterDataUrl, setAfterDataUrl] = useState('');
  const [timelapseFrames, setTimelapseFrames] = useState<string[]>([]);

  // Live cursor indicator over the wall
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Canvas refs
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cleanBufferRef = useRef<HTMLCanvasElement | null>(null);
  const sootBufferRef = useRef<HTMLCanvasElement | null>(null);
  const grimeBufferRef = useRef<HTMLCanvasElement | null>(null);
  const repaintedTileRef = useRef<HTMLCanvasElement | null>(null);

  // Refs for latest state so compositeWall stays referentially stable (no reset loops!)
  const mendedCracksRef = useRef<Record<string, boolean>>({});
  const pasteDecisionsRef = useRef<Record<string, PasteDecision>>({});
  const cleanPctRef = useRef(0);
  const cleanToolRef = useRef<CleanTool>('brush');

  mendedCracksRef.current = mendedCracks;
  pasteDecisionsRef.current = pasteDecisions;
  cleanPctRef.current = cleanPct;
  cleanToolRef.current = cleanTool;

  // Mutable interaction refs
  const audioRef = useRef<ConservationAudio | null>(null);
  if (!audioRef.current) {
    audioRef.current = new ConservationAudio();
  }
  const isPointerDownRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const initialAlphaRef = useRef<{ soot: number; grime: number }>({ soot: 1, grime: 1 });
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastMeasureAtRef = useRef(0);
  const lastFramePctRef = useRef(0);
  const milestoneHitRef = useRef<Set<number>>(new Set());
  const sessionStartRef = useRef<number>(Date.now());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setMilestoneToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setMilestoneToast(null), 2600);
  }, []);

  /** Composite clean wall + soot + stubborn grime + cracks + unpeeled paste-ups to the visible display canvas */
  const compositeWall = useCallback(
    (
      targetFacade: FacadeSpec,
      overrideMended?: Record<string, boolean>,
      overridePasteDecisions?: Record<string, PasteDecision>,
    ) => {
      const display = displayCanvasRef.current;
      const cleanBuf = cleanBufferRef.current;
      const sootBuf = sootBufferRef.current;
      const grimeBuf = grimeBufferRef.current;
      if (!display || !cleanBuf || !sootBuf || !grimeBuf) return;

      const ctx = display.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, WALL_W, WALL_H);
      ctx.drawImage(cleanBuf, 0, 0);
      ctx.drawImage(grimeBuf, 0, 0);
      ctx.drawImage(sootBuf, 0, 0);

      // Draw cracks (weathered dark fracture OR freshly filled warm lime mortar)
      const mendedMap = overrideMended ?? mendedCracksRef.current;
      for (const crack of targetFacade.cracks) {
        const isMended = Boolean(mendedMap[crack.id]);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        crack.points.forEach(([nx, ny], idx) => {
          const px = nx * WALL_W;
          const py = ny * WALL_H;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });

        if (isMended) {
          // Breathable warm Lisbon lime mortar infill
          ctx.strokeStyle = 'rgba(235, 228, 212, 0.94)';
          ctx.lineWidth = 6.2;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(176, 166, 148, 0.45)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else {
          // Cracked ceramic highlight lip + jagged dark crevice
          ctx.strokeStyle = 'rgba(255, 250, 240, 0.38)';
          ctx.lineWidth = 5.8;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(26, 22, 18, 0.88)';
          ctx.lineWidth = 3.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw unpeeled street paste-ups directly onto the composite for snapshots & Reveal
      const decisions = overridePasteDecisions ?? pasteDecisionsRef.current;
      for (const p of targetFacade.pasteUps) {
        if (decisions[p.id] === 'peeled') continue;
        drawPasteUpOnCanvas(ctx, p, decisions[p.id] === 'kept');
      }
    },
    [],
  );

  const captureSnapshot = useCallback((): string => {
    const display = displayCanvasRef.current;
    if (!display) return '';
    return display.toDataURL('image/jpeg', 0.86);
  }, []);

  /** Sample remaining alpha across soot + grime canvases for real progress % */
  const measureCleanProgress = useCallback(() => {
    const sootBuf = sootBufferRef.current;
    const grimeBuf = grimeBufferRef.current;
    if (!sootBuf || !grimeBuf) return { overall: 0, sootCleared: 0 };

    const sCtx = sootBuf.getContext('2d', { willReadFrequently: true });
    const gCtx = grimeBuf.getContext('2d', { willReadFrequently: true });
    if (!sCtx || !gCtx) return { overall: 0, sootCleared: 0 };

    const step = 16; // Fast strided alpha sampling (~2,400 pixels at 720×840)
    const sData = sCtx.getImageData(0, 0, WALL_W, WALL_H).data;
    const gData = gCtx.getImageData(0, 0, WALL_W, WALL_H).data;

    let sSum = 0;
    let gSum = 0;
    for (let y = 0; y < WALL_H; y += step) {
      for (let x = 0; x < WALL_W; x += step) {
        const idx = (y * WALL_W + x) * 4 + 3;
        sSum += sData[idx];
        gSum += gData[idx];
      }
    }

    const sRatio = Math.max(0, Math.min(1, 1 - sSum / Math.max(1, initialAlphaRef.current.soot)));
    const gRatio = Math.max(0, Math.min(1, 1 - gSum / Math.max(1, initialAlphaRef.current.grime)));
    const rawOverall = sRatio * 0.42 + gRatio * 0.58;
    // Slight forgiveness at the top end so 93% pixel removal reads as 100% spotless
    const overall = Math.min(100, Math.round((rawOverall / 0.93) * 100));
    const sootCleared = Math.min(100, Math.round((sRatio / 0.92) * 100));
    return { overall, sootCleared };
  }, []);

  /** Initialize / reset buffers ONLY when facade changes or Reset is pressed */
  const initializeFacade = useCallback(
    (targetFacade: FacadeSpec) => {
      if (!cleanBufferRef.current) {
        const c = document.createElement('canvas');
        c.width = WALL_W;
        c.height = WALL_H;
        cleanBufferRef.current = c;
      }
      if (!sootBufferRef.current) {
        const c = document.createElement('canvas');
        c.width = WALL_W;
        c.height = WALL_H;
        sootBufferRef.current = c;
      }
      if (!grimeBufferRef.current) {
        const c = document.createElement('canvas');
        c.width = WALL_W;
        c.height = WALL_H;
        grimeBufferRef.current = c;
      }

      repaintedTileRef.current = null;
      const cleanCtx = cleanBufferRef.current.getContext('2d');
      const sootCtx = sootBufferRef.current.getContext('2d', { willReadFrequently: true });
      const grimeCtx = grimeBufferRef.current.getContext('2d', { willReadFrequently: true });

      if (cleanCtx && sootCtx && grimeCtx) {
        renderCleanFacadeWall(cleanCtx, targetFacade, WALL_W, WALL_H, LIGHT_ANGLE, {
          hideMissingTile: true,
          repaintedTileCanvas: null,
        });
        generateWeatheringLayers(sootCtx, grimeCtx, targetFacade, WALL_W, WALL_H);

        const step = 16;
        const sData = sootCtx.getImageData(0, 0, WALL_W, WALL_H).data;
        const gData = grimeCtx.getImageData(0, 0, WALL_W, WALL_H).data;
        let sInit = 0;
        let gInit = 0;
        for (let y = 0; y < WALL_H; y += step) {
          for (let x = 0; x < WALL_W; x += step) {
            const idx = (y * WALL_W + x) * 4 + 3;
            sInit += sData[idx];
            gInit += gData[idx];
          }
        }
        initialAlphaRef.current = { soot: Math.max(1, sInit), grime: Math.max(1, gInit) };
      }

      const freshPaste: Record<string, PasteDecision> = {};
      for (const p of targetFacade.pasteUps) freshPaste[p.id] = 'pending';

      mendedCracksRef.current = {};
      pasteDecisionsRef.current = freshPaste;
      cleanPctRef.current = 0;

      setStage('clean');
      setCleanTool('brush');
      setCleanPct(0);
      setSootPct(0);
      setStrokes(0);
      setMendedCracks({});
      setTileRepainted(false);
      setTileRepaintNote('');
      setShowTilePainter(false);
      setPasteDecisions(freshPaste);
      setSelectedPasteId(null);
      setHasTouchedWall(false);
      setMilestoneToast(null);
      particlesRef.current = [];
      lastFramePctRef.current = 0;
      milestoneHitRef.current = new Set();
      sessionStartRef.current = Date.now();

      window.requestAnimationFrame(() => {
        compositeWall(targetFacade, {}, freshPaste);
        const snap = captureSnapshot();
        setBeforeDataUrl(snap);
        setAfterDataUrl(snap);
        setTimelapseFrames(snap ? [snap] : []);
      });
    },
    [captureSnapshot, compositeWall],
  );

  // Only re-initialize when switching to a different Lisbon facade
  useEffect(() => {
    initializeFacade(facade);
  }, [facade, initializeFacade]);

  // Re-composite whenever returning from Reveal back to the interactive wall canvas
  useEffect(() => {
    if (stage !== 'reveal') {
      compositeWall(facade);
    }
  }, [stage, facade, mendedCracks, pasteDecisions, compositeWall]);

  // Sync mute state
  useEffect(() => {
    audioRef.current?.setMuted(muted);
  }, [muted]);

  // Lightweight particle FX animation loop (dust motes, water sheen droplets, ceramic sparkles)
  useEffect(() => {
    const tick = () => {
      const fx = fxCanvasRef.current;
      if (fx) {
        const ctx = fx.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, WALL_W, WALL_H);
          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i--) {
            const p = list[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.kind === 'droplet') p.vy += 0.18;
            if (p.kind === 'dust') p.vy += 0.03;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
              list.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = p.alpha;
            if (p.kind === 'sparkle') {
              ctx.fillStyle = p.color;
              ctx.translate(p.x, p.y);
              const r = p.radius;
              ctx.beginPath();
              ctx.moveTo(0, -r * 1.9);
              ctx.quadraticCurveTo(0, 0, r * 1.9, 0);
              ctx.quadraticCurveTo(0, 0, 0, r * 1.9);
              ctx.quadraticCurveTo(0, 0, -r * 1.9, 0);
              ctx.quadraticCurveTo(0, 0, 0, -r * 1.9);
              ctx.fill();
            } else {
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const spawnScrubParticles = (x: number, y: number, tool: CleanTool, cleanRatio: number) => {
    const list = particlesRef.current;
    if (list.length > 90) return;

    if (tool === 'brush') {
      for (let i = 0; i < 2; i++) {
        list.push({
          x: x + (Math.random() - 0.5) * 38,
          y: y + (Math.random() - 0.5) * 38,
          vx: (Math.random() - 0.5) * 1.7,
          vy: -0.5 + Math.random() * 1.4,
          radius: 2 + Math.random() * 3.1,
          alpha: 0.55,
          decay: 0.022,
          kind: 'dust',
          color: '#A59882',
        });
      }
    } else {
      list.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.45 + Math.random() * 1.4,
        radius: 2.3 + Math.random() * 2.8,
        alpha: 0.72,
        decay: 0.026,
        kind: 'droplet',
        color: '#E6F4FF',
      });
      if (cleanRatio > 0.25 && Math.random() < 0.36) {
        list.push({
          x: x + (Math.random() - 0.5) * 44,
          y: y + (Math.random() - 0.5) * 44,
          vx: 0,
          vy: -0.25,
          radius: 4.2 + Math.random() * 3.8,
          alpha: 0.95,
          decay: 0.032,
          kind: 'sparkle',
          color: '#FFFFFF',
        });
      }
    }
  };

  /** Stamp a single brush/sponge dab across soot & grime layers */
  const applyCleanDab = (x: number, y: number, tool: CleanTool) => {
    const sootCtx = sootBufferRef.current?.getContext('2d');
    const grimeCtx = grimeBufferRef.current?.getContext('2d');
    if (!sootCtx || !grimeCtx) return;

    const stampOut = (ctx: CanvasRenderingContext2D, radius: number, strength: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const g = ctx.createRadialGradient(x, y, radius * 0.14, x, y, radius);
      g.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      g.addColorStop(0.65, `rgba(0, 0, 0, ${strength * 0.52})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (tool === 'brush') {
      // Soft brush sweeps dry soot rapidly and gently loosens stubborn mineral grime
      stampOut(sootCtx, 58, 0.74);
      stampOut(grimeCtx, 44, 0.075);
    } else {
      // Damp sponge clears remaining soot and lifts stubborn salt/moss across 2-3 satisfying passes
      stampOut(sootCtx, 48, 0.56);
      stampOut(grimeCtx, 48, 0.32);
    }
  };

  const getWallPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WALL_W,
      y: ((e.clientY - rect.top) / rect.height) * WALL_H,
    };
  };

  const maybeUpdateProgress = (force = false) => {
    const now = performance.now();
    if (!force && now - lastMeasureAtRef.current < 140) return;
    lastMeasureAtRef.current = now;

    const { overall, sootCleared } = measureCleanProgress();
    setCleanPct(overall);
    setSootPct(sootCleared);

    if (cleanToolRef.current === 'brush' && sootCleared >= 80 && !milestoneHitRef.current.has(1)) {
      milestoneHitRef.current.add(1);
      audioRef.current?.playCeramicSparkle(1);
      showToast('Loose soot cleared — switch to damp sponge for salt & moss');
    }

    for (const threshold of [35, 70, 92]) {
      if (overall >= threshold && !milestoneHitRef.current.has(threshold)) {
        milestoneHitRef.current.add(threshold);
        audioRef.current?.playCeramicSparkle(threshold === 92 ? 4 : threshold === 70 ? 3 : 2);
        if (threshold === 92) {
          showToast('Glaze gleaming! Ready to mend cracks & missing tile.');
        }
      }
    }

    if (overall - lastFramePctRef.current >= 14) {
      lastFramePctRef.current = overall;
      const snap = captureSnapshot();
      if (snap) {
        setTimelapseFrames(prev => (prev.length < 18 ? [...prev, snap] : prev));
      }
    }
  };

  const handleWallPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (stage !== 'clean') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getWallPoint(e);
    isPointerDownRef.current = true;
    lastPtRef.current = pt;
    setHasTouchedWall(true);
    setStrokes(s => s + 1);
    setCursorPos({ x: pt.x, y: pt.y, active: true });

    applyCleanDab(pt.x, pt.y, cleanTool);
    spawnScrubParticles(pt.x, pt.y, cleanTool, cleanPctRef.current / 100);
    audioRef.current?.playScrub(cleanTool, 14, facade.surfaceType, cleanPctRef.current / 100);
    compositeWall(facade);
    maybeUpdateProgress();
  };

  const handleWallPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const pt = getWallPoint(e);
    setCursorPos({ x: pt.x, y: pt.y, active: stage === 'clean' });
    if (stage !== 'clean' || !isPointerDownRef.current || !lastPtRef.current) return;

    const prev = lastPtRef.current;
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    const dist = Math.hypot(dx, dy);

    const steps = Math.max(1, Math.ceil(dist / 13));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      applyCleanDab(prev.x + dx * t, prev.y + dy * t, cleanTool);
    }

    if (dist > 4) {
      spawnScrubParticles(pt.x, pt.y, cleanTool, cleanPctRef.current / 100);
      audioRef.current?.playScrub(cleanTool, dist, facade.surfaceType, cleanPctRef.current / 100);
    }

    lastPtRef.current = pt;
    compositeWall(facade);
    maybeUpdateProgress();
  };

  const handleWallPointerUp = () => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    lastPtRef.current = null;
    maybeUpdateProgress(true);
  };

  const handleWallPointerLeave = () => {
    setCursorPos(p => ({ ...p, active: false }));
  };

  /** Stage 2: Mend a crack with breathable lime mortar */
  const handleMendCrack = (crackId: string) => {
    if (mendedCracks[crackId]) return;
    const next = { ...mendedCracks, [crackId]: true };
    mendedCracksRef.current = next;
    setMendedCracks(next);
    audioRef.current?.playMortarSeal();
    compositeWall(facade, next);

    const crack = facade.cracks.find(c => c.id === crackId);
    if (crack) {
      for (const [nx, ny] of crack.points) {
        particlesRef.current.push({
          x: nx * WALL_W,
          y: ny * WALL_H,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -0.6,
          radius: 5,
          alpha: 0.95,
          decay: 0.03,
          kind: 'sparkle',
          color: '#FFFDF7',
        });
      }
    }

    window.requestAnimationFrame(() => {
      const snap = captureSnapshot();
      if (snap) setTimelapseFrames(prev => [...prev, snap]);
    });
  };

  /** Stage 2: Receive fired replacement tile from TilePainterModal */
  const handleTileRepaintComplete = (tileCanvas: HTMLCanvasElement, note: string) => {
    repaintedTileRef.current = tileCanvas;
    setTileRepainted(true);
    setTileRepaintNote(note);
    setShowTilePainter(false);

    const cleanCtx = cleanBufferRef.current?.getContext('2d');
    if (cleanCtx) {
      renderCleanFacadeWall(cleanCtx, facade, WALL_W, WALL_H, LIGHT_ANGLE, {
        hideMissingTile: true,
        repaintedTileCanvas: tileCanvas,
      });
    }
    compositeWall(facade);
    showToast('Replacement tile pressed into lime bed!');

    window.requestAnimationFrame(() => {
      const snap = captureSnapshot();
      if (snap) setTimelapseFrames(prev => [...prev, snap]);
    });
  };

  /** Stage 3: Decide to peel or keep a Lisbon street paste-up */
  const handlePasteDecision = (pasteId: string, decision: 'peeled' | 'kept') => {
    const next = { ...pasteDecisions, [pasteId]: decision };
    pasteDecisionsRef.current = next;
    setPasteDecisions(next);
    setSelectedPasteId(null);

    if (decision === 'peeled') {
      audioRef.current?.playPaperPeel();
      showToast('Paste-up peeled away — glazed ceramic revealed underneath.');
    } else {
      audioRef.current?.playCeramicSparkle(3);
      showToast('Preserved as part of this street’s story.');
    }

    compositeWall(facade, undefined, next);
    window.requestAnimationFrame(() => {
      const snap = captureSnapshot();
      if (snap) setTimelapseFrames(prev => [...prev, snap]);
    });
  };

  /** Enter Stage 4 Reveal & capture final restored snapshot */
  const enterReveal = () => {
    const finalized: Record<string, PasteDecision> = { ...pasteDecisionsRef.current };
    for (const p of facade.pasteUps) {
      if (finalized[p.id] === 'pending') finalized[p.id] = 'kept';
    }
    pasteDecisionsRef.current = finalized;
    setPasteDecisions(finalized);
    compositeWall(facade, undefined, finalized);
    const finalSnap = captureSnapshot();
    setAfterDataUrl(finalSnap);
    setTimelapseFrames(prev => (finalSnap ? [...prev, finalSnap] : prev));
    audioRef.current?.playStampCertify();
    setStage('reveal');
  };

  /** Quick helper to finish remaining cleaning cleanly */
  const finishCleaning = () => {
    const sootCtx = sootBufferRef.current?.getContext('2d');
    const grimeCtx = grimeBufferRef.current?.getContext('2d');
    sootCtx?.clearRect(0, 0, WALL_W, WALL_H);
    grimeCtx?.clearRect(0, 0, WALL_W, WALL_H);
    setCleanPct(100);
    setSootPct(100);
    setHasTouchedWall(true);
    compositeWall(facade);
    audioRef.current?.playCeramicSparkle(4);
    const snap = captureSnapshot();
    if (snap) setTimelapseFrames(prev => [...prev, snap]);
  };

  const cracksMendedCount = Object.values(mendedCracks).filter(Boolean).length;
  const allCracksMended = cracksMendedCount === facade.cracks.length;
  const pasteUpsPeeled = Object.values(pasteDecisions).filter(v => v === 'peeled').length;
  const pasteUpsKept = Object.values(pasteDecisions).filter(v => v === 'kept').length;
  const allPasteDecided = facade.pasteUps.every(p => pasteDecisions[p.id] !== 'pending');

  const tilesTotal = facade.cols * facade.rows;
  const tilesCleaned = Math.round((cleanPct / 100) * tilesTotal);

  const sessionStats: SessionStats = {
    cleanPct,
    tilesTotal,
    tilesCleaned,
    strokes,
    cracksMended: cracksMendedCount,
    cracksTotal: facade.cracks.length,
    tileRepainted,
    tileRepaintNote,
    pasteUpsPeeled,
    pasteUpsKept,
    elapsedSeconds: Math.max(1, (Date.now() - sessionStartRef.current) / 1000),
  };

  const missingTileBox = {
    left: `${(facade.missingTile.col / facade.cols) * 100}%`,
    top: `${(facade.missingTile.row / facade.rows) * 100}%`,
    width: `${(1 / facade.cols) * 100}%`,
    height: `${(1 / facade.rows) * 100}%`,
  };

  const stageSteps: Array<{ id: Stage; num: string; label: string; done: boolean }> = [
    { id: 'clean', num: '01', label: 'Clean', done: cleanPct >= 88 },
    { id: 'mend', num: '02', label: 'Mend', done: allCracksMended && tileRepainted },
    { id: 'decide', num: '03', label: 'Decide', done: allPasteDecided },
    { id: 'reveal', num: '04', label: 'Reveal', done: stage === 'reveal' },
  ];

  return (
    <div className={styles.page}>
      {/* Top Studio Header Bar */}
      <header className={styles.topBar}>
        <div className={styles.brandGroup}>
          <span className={styles.brandSeal} style={{ backgroundColor: facade.accentColor }}>
            AZ
          </span>
          <div>
            <h1 className={styles.brandTitle}>Restore the Facade</h1>
            <p className={styles.brandSub}>Lisbon azulejo conservation · tactile prototype</p>
          </div>
        </div>

        <div className={styles.topControls}>
          <Link to="pattern-atlas" className={styles.headerLink}>
            <AtlasIcon width={14} height={14} />
            Pattern atlas
          </Link>
          <button
            type="button"
            className={`${styles.iconPill} ${phonePreview ? styles.iconPillActive : ''}`}
            onClick={() => {
              setPhonePreview(p => !p);
              audioRef.current?.playTap();
            }}
            title={phonePreview ? 'Switch to wide wall view' : 'Switch to 390px phone frame'}
          >
            <PhoneIcon width={14} height={14} />
            <span className={styles.hideMobile}>{phonePreview ? 'Phone' : 'Wide'}</span>
          </button>
          <button
            type="button"
            className={styles.iconPill}
            onClick={() => setMuted(m => !m)}
            aria-label={muted ? 'Unmute sound and haptics' : 'Mute sound and haptics'}
            title={muted ? 'Sound off' : 'Sound & haptics on'}
          >
            {muted ? <SoundOffIcon width={15} height={15} /> : <SoundOnIcon width={15} height={15} />}
          </button>
        </div>
      </header>

      {/* Lisbon Facade Selector Strip */}
      <nav className={styles.facadeStrip} aria-label="Choose a Lisbon facade">
        {LISBON_FACADES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.facadeChip} ${idx === facadeIndex ? styles.facadeChipActive : ''}`}
            onClick={() => {
              audioRef.current?.playTap();
              setFacadeIndex(idx);
            }}
          >
            <span className={styles.facadeDot} style={{ backgroundColor: item.accentColor }} />
            <span>{item.shortName}</span>
            <span className={styles.facadeYear}>{item.year.split(' ')[1] ?? item.year}</span>
          </button>
        ))}
      </nav>

      {/* Main Centered Playable Container */}
      <main className={`${styles.workspace} ${phonePreview ? styles.workspacePhone : styles.workspaceWide}`}>
        {/* 4-Stage Conservation Progress Rail */}
        <div className={styles.stageRail} role="tablist" aria-label="Restoration stages">
          {stageSteps.map(step => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={stage === step.id}
              className={`${styles.stageTab} ${stage === step.id ? styles.stageTabActive : ''} ${step.done ? styles.stageTabDone : ''}`}
              onClick={() => {
                if (step.id === 'reveal') {
                  enterReveal();
                } else {
                  audioRef.current?.playTap();
                  setStage(step.id);
                }
              }}
            >
              <span className={styles.stageNum}>{step.done ? '✓' : step.num}</span>
              <span>{step.label}</span>
            </button>
          ))}
        </div>

        {/* Street Plaque & Live Metric Header */}
        <div className={styles.facadeMetaBar}>
          <div className={styles.facadeStreetBlock}>
            <span className={styles.neighborhoodTag}>{facade.neighborhood}</span>
            <h2 className={styles.streetTitle}>{facade.street}</h2>
            <p className={styles.techniqueSub}>
              {facade.name} · {facade.technique}
            </p>
          </div>
          {stage !== 'reveal' && (
            <div className={styles.progressBadge}>
              <span className={styles.progressPct}>{cleanPct}%</span>
              <span className={styles.progressLabel}>clean</span>
            </div>
          )}
        </div>

        {stage === 'reveal' ? (
          <KeepsakeReveal
            facade={facade}
            beforeDataUrl={beforeDataUrl}
            afterDataUrl={afterDataUrl}
            timelapseFrames={timelapseFrames}
            stats={sessionStats}
            audio={audioRef.current}
            onRestoreAnother={() => {
              audioRef.current?.playTap();
              setFacadeIndex(i => (i + 1) % LISBON_FACADES.length);
            }}
            onReplayClean={() => {
              audioRef.current?.playTap();
              initializeFacade(facade);
            }}
          />
        ) : (
          <>
            {/* Interactive Azulejo Wall Stage */}
            <div className={styles.wallCard}>
              <div className={styles.wallAspect}>
                <canvas
                  ref={displayCanvasRef}
                  width={WALL_W}
                  height={WALL_H}
                  className={`${styles.wallCanvas} ${stage === 'clean' ? styles.wallCanvasScrubbing : ''}`}
                  onPointerDown={handleWallPointerDown}
                  onPointerMove={handleWallPointerMove}
                  onPointerUp={handleWallPointerUp}
                  onPointerCancel={handleWallPointerUp}
                  onPointerLeave={handleWallPointerLeave}
                />
                <canvas
                  ref={fxCanvasRef}
                  width={WALL_W}
                  height={WALL_H}
                  className={styles.fxCanvas}
                />

                {stage === 'clean' && !hasTouchedWall && (
                  <div className={styles.touchPrompt} aria-hidden="true">
                    <span className={styles.touchPromptPill}>
                      <BrushIcon width={15} height={15} />
                      Drag across the tiles to lift Lisbon street soot
                    </span>
                  </div>
                )}

                {stage === 'clean' && cursorPos.active && (
                  <div
                    className={`${styles.toolCursor} ${cleanTool === 'sponge' ? styles.toolCursorSponge : ''}`}
                    style={{
                      left: `${(cursorPos.x / WALL_W) * 100}%`,
                      top: `${(cursorPos.y / WALL_H) * 100}%`,
                      width: cleanTool === 'brush' ? '16%' : '13.2%',
                    }}
                    aria-hidden="true"
                  />
                )}

                {/* Stage 2 Interactive Crack & Missing Tile Hotspots */}
                {stage === 'mend' && (
                  <div className={styles.overlayLayer}>
                    {facade.cracks.map(crack => {
                      const mid = crack.points[Math.floor(crack.points.length / 2)];
                      const isMended = Boolean(mendedCracks[crack.id]);
                      return (
                        <button
                          key={crack.id}
                          type="button"
                          className={`${styles.crackPin} ${isMended ? styles.crackPinDone : ''}`}
                          style={{ left: `${mid[0] * 100}%`, top: `${mid[1] * 100}%` }}
                          onClick={() => handleMendCrack(crack.id)}
                          aria-label={isMended ? `${crack.label} sealed` : `Fill ${crack.label} with lime mortar`}
                        >
                          {isMended ? (
                            <>
                              <CheckIcon width={12} height={12} />
                              Sealed
                            </>
                          ) : (
                            <>
                              <TrowelIcon width={12} height={12} />
                              Fill crack
                            </>
                          )}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      className={`${styles.missingTileHotspot} ${tileRepainted ? styles.missingTileDone : ''}`}
                      style={missingTileBox}
                      onClick={() => {
                        audioRef.current?.playTap();
                        setShowTilePainter(true);
                      }}
                    >
                      <span className={styles.missingTileBadge}>
                        {tileRepainted ? '✓ Repainted' : 'Paint tile'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Stage 3 Interactive Street Paste-Up Curatorial Overlay */}
                {stage === 'decide' && (
                  <div className={styles.overlayLayer}>
                    {facade.pasteUps.map(p => {
                      const decision = pasteDecisions[p.id] ?? 'pending';
                      if (decision === 'peeled') return null;
                      const isSelected = selectedPasteId === p.id;
                      return (
                        <div
                          key={p.id}
                          className={`${styles.pasteHotspot} ${decision === 'kept' ? styles.pasteHotspotKept : ''}`}
                          style={{
                            left: `${p.x * 100}%`,
                            top: `${p.y * 100}%`,
                            width: `${p.w * 100}%`,
                            height: `${p.h * 100}%`,
                            transform: `rotate(${p.rotation}deg)`,
                          }}
                        >
                          <button
                            type="button"
                            className={styles.pasteSelectBtn}
                            onClick={() => {
                              audioRef.current?.playTap();
                              setSelectedPasteId(isSelected ? null : p.id);
                            }}
                          >
                            <span className={styles.pasteDecisionPill}>
                              {decision === 'kept' ? '✓ Kept on wall' : `Tap: ${p.title}`}
                            </span>
                          </button>

                          {isSelected && (
                            <div className={styles.pastePopover} style={{ transform: `rotate(${-p.rotation}deg)` }}>
                              <button
                                type="button"
                                className={styles.peelActionBtn}
                                onClick={() => handlePasteDecision(p.id, 'peeled')}
                              >
                                <PeelIcon width={13} height={13} />
                                Peel off
                              </button>
                              <button
                                type="button"
                                className={styles.keepActionBtn}
                                onClick={() => handlePasteDecision(p.id, 'kept')}
                              >
                                <CheckIcon width={13} height={13} />
                                Keep
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {milestoneToast && (
                  <div className={styles.toastBanner} role="status" aria-live="polite">
                    <SparkleIcon width={14} height={14} />
                    <span>{milestoneToast}</span>
                  </div>
                )}
              </div>

              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${cleanPct}%`, backgroundColor: facade.accentColor }}
                />
              </div>
            </div>

            {/* Stage-Specific Tactile Tool Tray */}
            <div className={styles.toolDeck}>
              {stage === 'clean' && (
                <>
                  <div className={styles.toolRow}>
                    <button
                      type="button"
                      className={`${styles.toolCard} ${cleanTool === 'brush' ? styles.toolCardActive : ''}`}
                      onClick={() => {
                        setCleanTool('brush');
                        audioRef.current?.playTap();
                      }}
                    >
                      <span className={styles.toolIconWrap}>
                        <BrushIcon width={18} height={18} />
                      </span>
                      <span className={styles.toolCopy}>
                        <strong>Soft brush</strong>
                        <small>Loose soot · {sootPct}%</small>
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.toolCard} ${cleanTool === 'sponge' ? styles.toolCardActive : ''}`}
                      onClick={() => {
                        setCleanTool('sponge');
                        audioRef.current?.playTap();
                      }}
                    >
                      <span className={styles.toolIconWrap}>
                        <SpongeIcon width={18} height={18} />
                      </span>
                      <span className={styles.toolCopy}>
                        <strong>Damp sponge</strong>
                        <small>Stubborn grime</small>
                      </span>
                    </button>
                  </div>

                  <div className={styles.deckFooter}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => {
                        audioRef.current?.playTap();
                        initializeFacade(facade);
                      }}
                    >
                      <ResetIcon width={14} height={14} />
                      Reset
                    </button>

                    <div className={styles.deckFooterRight}>
                      {cleanPct < 88 && (
                        <button type="button" className={styles.subtleBtn} onClick={finishCleaning}>
                          Spotless preview
                        </button>
                      )}
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => {
                          audioRef.current?.playTap();
                          setStage('mend');
                        }}
                      >
                        Mend cracks
                        <ArrowRightIcon width={14} height={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {stage === 'mend' && (
                <>
                  <div className={styles.stageGuidance}>
                    <div className={styles.guidanceItem}>
                      <TrowelIcon width={16} height={16} />
                      <span>
                        <strong>Lime mortar:</strong> tap the {facade.cracks.length} hairline cracks ({cracksMendedCount}/{facade.cracks.length} sealed)
                      </span>
                    </div>
                    <div className={styles.guidanceItem}>
                      <SparkleIcon width={16} height={16} />
                      <span>
                        <strong>Missing tile:</strong> {tileRepainted ? 'replacement glazed & fired' : 'tap the raw terracotta gap to paint a new tile'}
                      </span>
                    </div>
                  </div>

                  <div className={styles.deckFooter}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => {
                        audioRef.current?.playTap();
                        setStage('clean');
                      }}
                    >
                      Back to clean
                    </button>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => {
                        audioRef.current?.playTap();
                        setStage('decide');
                      }}
                    >
                      Street art
                      <ArrowRightIcon width={14} height={14} />
                    </button>
                  </div>
                </>
              )}

              {stage === 'decide' && (
                <>
                  <div className={styles.stageGuidance}>
                    <div className={styles.guidanceItem}>
                      <PeelIcon width={16} height={16} />
                      <span>
                        <strong>Your facade, your call:</strong> tap each paste-up to peel it back to the glaze or keep it as street history.
                      </span>
                    </div>
                  </div>

                  <div className={styles.deckFooter}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => {
                        audioRef.current?.playTap();
                        setStage('mend');
                      }}
                    >
                      Back to mend
                    </button>
                    <button type="button" className={styles.primaryBtn} onClick={enterReveal}>
                      Reveal & stamp
                      <ArrowRightIcon width={14} height={14} />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Compact Historical Field Note */}
            <aside className={styles.fieldNote}>
              <div className={styles.fieldNoteHead}>
                <span className={styles.fieldNoteTag}>{facade.era}</span>
                <span className={styles.fieldNoteWorkshop}>{facade.workshop}</span>
              </div>
              <p className={styles.fieldNoteBody}>{facade.historicalNote}</p>
              <p className={styles.fieldNoteConservation}>
                <strong>Conservator’s note:</strong> {facade.conservationNote}
              </p>
            </aside>
          </>
        )}
      </main>

      {showTilePainter && (
        <TilePainterModal
          facade={facade}
          lightAngleRad={LIGHT_ANGLE}
          audio={audioRef.current}
          onClose={() => setShowTilePainter(false)}
          onComplete={handleTileRepaintComplete}
        />
      )}
    </div>
  );
}

/** Draw authentic Lisbon paper wheatpaste poster / stencil directly onto the 2× Canvas wall */
function drawPasteUpOnCanvas(
  ctx: CanvasRenderingContext2D,
  p: FacadePasteUp,
  isKept: boolean,
) {
  const x = p.x * WALL_W;
  const y = p.y * WALL_H;
  const w = p.w * WALL_W;
  const h = p.h * WALL_H;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((p.rotation * Math.PI) / 180);

  ctx.shadowColor = 'rgba(20, 18, 14, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;

  // Slightly torn wheatpaste paper sheet
  ctx.fillStyle = p.paper;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 3);
  ctx.lineTo(w / 2 - 5, -h / 2);
  ctx.lineTo(w / 2, h / 2 - 11);
  ctx.lineTo(w / 2 - 16, h / 2);
  ctx.lineTo(-w / 2 + 4, h / 2 - 3);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Inner poster graphic border
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);

  if (p.kind === 'sardine-stencil') {
    // Crisp Lisbon linocut sardine positioned cleanly above the title
    const sy = -h * 0.16;
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.ellipse(-10, sy, w * 0.24, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.12, sy);
    ctx.lineTo(w * 0.27, sy - h * 0.11);
    ctx.lineTo(w * 0.27, sy + h * 0.11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.paper;
    ctx.beginPath();
    ctx.arc(-w * 0.2, sy - 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'tram-sticker') {
    ctx.fillStyle = p.accent;
    ctx.fillRect(-w / 2 + 16, -h / 2 + 16, w - 32, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 17px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LISBOA · 28E', 0, -h / 2 + 37);
  } else {
    ctx.fillStyle = p.accent;
    ctx.fillRect(-w / 2 + 16, -h / 2 + 16, w - 32, 13);
  }

  ctx.fillStyle = p.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 22px Georgia, "Times New Roman", serif';
  ctx.fillText(p.title, 0, h * 0.16);

  ctx.fillStyle = 'rgba(34, 30, 27, 0.72)';
  ctx.font = '600 14px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(p.subtitle, 0, h * 0.34);

  if (!isKept) {
    ctx.fillStyle = 'rgba(180, 168, 146, 0.65)';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 18, h / 2);
    ctx.lineTo(w / 2, h / 2 - 18);
    ctx.lineTo(w / 2 - 18, h / 2 - 18);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}
