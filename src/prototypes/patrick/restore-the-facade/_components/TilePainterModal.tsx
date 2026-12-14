import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { FacadeSpec } from '../_data/azulejos';
import type { ConservationAudio } from '../_lib/sound';
import { CheckIcon, ResetIcon, SparkleIcon, SymmetryIcon } from './Icons';
import styles from './RestoreFacade.module.css';

interface TilePainterModalProps {
  facade: FacadeSpec;
  lightAngleRad: number;
  audio: ConservationAudio;
  onClose: () => void;
  onComplete: (canvas: HTMLCanvasElement, note: string) => void;
}

const CANVAS_SIZE = 560;

export function TilePainterModal({
  facade,
  lightAngleRad,
  audio,
  onClose,
  onComplete,
}: TilePainterModalProps) {
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const [activeColor, setActiveColor] = useState(facade.palette[0]?.hex ?? '#1B468F');
  const [brushSize, setBrushSize] = useState(11);
  const [symmetry, setSymmetry] = useState<'none' | 'quad'>('quad');
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  // Initialize blank tin-glazed bisque tile + subtle reference ghost guide
  useEffect(() => {
    const paint = paintCanvasRef.current;
    const guide = guideCanvasRef.current;
    if (!paint || !guide) return;

    const pCtx = paint.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#F7F4EC';
      pCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    const gCtx = guide.getContext('2d');
    if (gCtx) {
      gCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      gCtx.save();
      gCtx.scale(CANVAS_SIZE / 100, CANVAS_SIZE / 100);
      facade.drawTile(gCtx, facade.missingTile.col, facade.missingTile.row, 100, lightAngleRad);
      gCtx.restore();
    }
  }, [facade, lightAngleRad]);

  const getPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = paintCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const paintSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = paintCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = activeColor;
    ctx.fillStyle = activeColor;
    ctx.lineWidth = brushSize * 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawLine = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    drawLine(from.x, from.y, to.x, to.y);
    if (symmetry === 'quad') {
      drawLine(CANVAS_SIZE - from.x, from.y, CANVAS_SIZE - to.x, to.y);
      drawLine(from.x, CANVAS_SIZE - from.y, to.x, CANVAS_SIZE - to.y);
      drawLine(CANVAS_SIZE - from.x, CANVAS_SIZE - from.y, CANVAS_SIZE - to.x, CANVAS_SIZE - to.y);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    isDrawingRef.current = true;
    lastPtRef.current = pt;
    paintSegment(pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
    setStrokeCount(c => c + 1);
    audio.playTap();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const pt = getPoint(e);
    paintSegment(lastPtRef.current, pt);
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearTile = () => {
    const ctx = paintCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F7F4EC';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setStrokeCount(0);
    audio.playTap();
  };

  const traceMasterTemplate = () => {
    const paint = paintCanvasRef.current;
    const guide = guideCanvasRef.current;
    if (!paint || !guide) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;
    pCtx.drawImage(guide, 0, 0);
    setStrokeCount(c => Math.max(c + 1, 4));
    audio.playCeramicSparkle(2);
  };

  const handleFireTile = () => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const copy = document.createElement('canvas');
    copy.width = CANVAS_SIZE;
    copy.height = CANVAS_SIZE;
    const ctx = copy.getContext('2d');
    if (ctx) {
      ctx.drawImage(paint, 0, 0);
    }
    const note =
      strokeCount >= 3
        ? `Hand-glazed replacement fired (${symmetry === 'quad' ? '4-way stencil symmetry' : 'freehand majólica'}).`
        : 'Minimalist honest-infill tile fired in keeping with conservation standards.';
    audio.playMortarSeal();
    onComplete(copy, note);
  };

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-label="Repaint missing azulejo tile">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div>
            <p className={styles.modalEyebrow}>Missing tile · Row {facade.missingTile.row + 1}, Col {facade.missingTile.col + 1}</p>
            <h3 className={styles.modalTitle}>Glaze a replacement tile</h3>
          </div>
          <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close tile painter">
            ✕
          </button>
        </div>

        <p className={styles.modalHint}>
          Paint over the tin-white bisque so the {facade.moduleLabel} carries across the gap. Later, Gemini 4 Neon will inspect how closely your pattern aligns with the surrounding tiles.
        </p>

        <div className={styles.painterStage}>
          <canvas
            ref={paintCanvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className={styles.painterCanvas}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
          <canvas
            ref={guideCanvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className={styles.painterGuide}
            style={{ opacity: showGuide ? 0.24 : 0 }}
          />
          {symmetry === 'quad' && (
            <div className={styles.symmetryAxes} aria-hidden="true" />
          )}
        </div>

        <div className={styles.painterControls}>
          <div className={styles.pigmentRow} role="radiogroup" aria-label="Mineral glaze pigments">
            {facade.palette.map(swatch => (
              <button
                key={swatch.hex}
                type="button"
                className={`${styles.pigmentBtn} ${activeColor === swatch.hex ? styles.pigmentBtnActive : ''}`}
                style={{ backgroundColor: swatch.hex }}
                onClick={() => {
                  setActiveColor(swatch.hex);
                  audio.playTap();
                }}
                title={`${swatch.name} (${swatch.mineral})`}
                aria-label={swatch.name}
                aria-checked={activeColor === swatch.hex}
                role="radio"
              />
            ))}
          </div>

          <div className={styles.painterActionsRow}>
            <button
              type="button"
              className={`${styles.miniPill} ${symmetry === 'quad' ? styles.miniPillActive : ''}`}
              onClick={() => {
                setSymmetry(s => (s === 'quad' ? 'none' : 'quad'));
                audio.playTap();
              }}
            >
              <SymmetryIcon width={14} height={14} />
              {symmetry === 'quad' ? '4-way mirror' : 'Freehand'}
            </button>

            <button
              type="button"
              className={`${styles.miniPill} ${showGuide ? styles.miniPillActive : ''}`}
              onClick={() => {
                setShowGuide(g => !g);
                audio.playTap();
              }}
            >
              {showGuide ? 'Ghost guide on' : 'Ghost guide off'}
            </button>

            <label className={styles.sizeControl}>
              <span>Tip</span>
              <input
                type="range"
                min={5}
                max={22}
                value={brushSize}
                onChange={e => setBrushSize(Number(e.target.value))}
              />
            </label>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <div className={styles.modalFooterLeft}>
            <button type="button" className={styles.ghostBtn} onClick={clearTile}>
              <ResetIcon width={14} height={14} />
              Clear
            </button>
            <button type="button" className={styles.ghostBtn} onClick={traceMasterTemplate}>
              <SparkleIcon width={14} height={14} />
              Use stencil
            </button>
          </div>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={handleFireTile}
            disabled={strokeCount === 0}
          >
            <CheckIcon width={15} height={15} />
            Fire & press tile
          </button>
        </div>
      </div>
    </div>
  );
}
