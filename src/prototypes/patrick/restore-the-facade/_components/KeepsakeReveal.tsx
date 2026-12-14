import { useEffect, useState } from 'react';
import type { FacadeSpec } from '../_data/azulejos';
import type { ConservationAudio } from '../_lib/sound';
import { DownloadIcon, PauseIcon, PlayIcon, ResetIcon } from './Icons';
import styles from './RestoreFacade.module.css';

export interface SessionStats {
  cleanPct: number;
  tilesTotal: number;
  tilesCleaned: number;
  strokes: number;
  cracksMended: number;
  cracksTotal: number;
  tileRepainted: boolean;
  tileRepaintNote: string;
  pasteUpsPeeled: number;
  pasteUpsKept: number;
  elapsedSeconds: number;
}

interface KeepsakeRevealProps {
  facade: FacadeSpec;
  beforeDataUrl: string;
  afterDataUrl: string;
  timelapseFrames: string[];
  stats: SessionStats;
  audio: ConservationAudio;
  onRestoreAnother: () => void;
  onReplayClean: () => void;
}

function formatDuration(seconds: number): string {
  const s = Math.max(1, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
}

export function KeepsakeReveal({
  facade,
  beforeDataUrl,
  afterDataUrl,
  timelapseFrames,
  stats,
  audio,
  onRestoreAnother,
  onReplayClean,
}: KeepsakeRevealProps) {
  const [viewMode, setViewMode] = useState<'compare' | 'timelapse'>('compare');
  const [sliderPct, setSliderPct] = useState(54);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  const frames = timelapseFrames.length > 1 ? timelapseFrames : [beforeDataUrl, afterDataUrl].filter(Boolean);

  useEffect(() => {
    if (viewMode !== 'timelapse' || !isPlaying || frames.length <= 1) return;
    const id = window.setInterval(() => {
      setFrameIndex(prev => (prev + 1) % frames.length);
    }, 460);
    return () => window.clearInterval(id);
  }, [viewMode, isPlaying, frames.length]);

  const handleDownloadKeepsake = () => {
    audio.playTap();
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Archival passport paper background
    ctx.fillStyle = '#F6F1E6';
    ctx.fillRect(0, 0, W, H);

    // Subtle passport hairline border
    ctx.strokeStyle = 'rgba(24, 28, 38, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Header
    ctx.fillStyle = '#5B564B';
    ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('LISBOA · CONSERVATION PASSPORT · 2026', 72, 98);

    ctx.fillStyle = '#171A21';
    ctx.font = '700 50px Georgia, "Times New Roman", serif';
    ctx.fillText(facade.street, 72, 162);

    ctx.fillStyle = '#4B5563';
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(`${facade.name} · ${facade.year} · ${facade.technique}`, 72, 204);

    // Draw side-by-side Before / After facade frames
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>(resolve => {
        if (!src) return resolve(null);
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    void Promise.all([loadImg(beforeDataUrl), loadImg(afterDataUrl)]).then(([beforeImg, afterImg]) => {
      const boxY = 248;
      const boxH = 620;
      const boxW = 456;

      if (beforeImg) {
        ctx.drawImage(beforeImg, 72, boxY, boxW, boxH);
        ctx.fillStyle = 'rgba(23, 26, 33, 0.78)';
        ctx.fillRect(92, boxY + 18, 120, 38);
        ctx.fillStyle = '#F6F1E6';
        ctx.font = '600 18px ui-monospace, monospace';
        ctx.fillText('BEFORE', 114, boxY + 43);
      }
      if (afterImg) {
        ctx.drawImage(afterImg, 552, boxY, boxW, boxH);
        ctx.fillStyle = facade.accentColor;
        ctx.fillRect(572, boxY + 18, 134, 38);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 18px ui-monospace, monospace';
        ctx.fillText('RESTORED', 590, boxY + 43);
      }

      // Real stats strip
      const statY = 928;
      ctx.strokeStyle = 'rgba(24, 28, 38, 0.14)';
      ctx.beginPath();
      ctx.moveTo(72, statY - 24);
      ctx.lineTo(W - 72, statY - 24);
      ctx.stroke();

      const items = [
        { k: 'TILES CLEANED', v: `${stats.tilesCleaned}/${stats.tilesTotal}` },
        { k: 'LIME MORTAR', v: `${stats.cracksMended} cracks` },
        { k: 'STREET ART', v: `${stats.pasteUpsKept} kept · ${stats.pasteUpsPeeled} peeled` },
        { k: 'SESSION TIME', v: formatDuration(stats.elapsedSeconds) },
      ];
      items.forEach((item, idx) => {
        const ix = 72 + idx * 238;
        ctx.fillStyle = '#6B665A';
        ctx.font = '600 17px ui-monospace, monospace';
        ctx.fillText(item.k, ix, statY + 12);
        ctx.fillStyle = '#171A21';
        ctx.font = '700 28px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(item.v, ix, statY + 52);
      });

      // Pigment swatches
      facade.palette.forEach((p, idx) => {
        const sx = 72 + idx * 54;
        ctx.fillStyle = p.hex;
        ctx.beginPath();
        ctx.arc(sx + 18, 1070, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(23,26,33,0.18)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      ctx.fillStyle = '#4B5563';
      ctx.font = '500 22px Georgia, serif';
      ctx.fillText(`Workshop: ${facade.workshop}`, 72, 1142);
      ctx.fillStyle = '#736D60';
      ctx.font = '500 20px ui-monospace, monospace';
      ctx.fillText('RESTORE THE FACADE · STUDIO.ITSPATMORGAN.COM', 72, 1264);

      // Circular rubber stamp seal on bottom right
      ctx.save();
      ctx.translate(W - 196, 1138);
      ctx.rotate(-0.16);
      ctx.strokeStyle = '#B83925';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#B83925';
      ctx.textAlign = 'center';
      ctx.font = '700 21px ui-monospace, monospace';
      ctx.fillText('RESTAURADO', 0, -14);
      ctx.font = '700 30px Georgia, serif';
      ctx.fillText('LISBOA', 0, 20);
      ctx.font = '600 15px ui-monospace, monospace';
      ctx.fillText(`${stats.cleanPct}% CLEAN`, 0, 48);
      ctx.restore();

      const link = document.createElement('a');
      link.download = `lisboa-facade-${facade.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2400);
    });
  };

  return (
    <div className={styles.revealShell}>
      {/* Mode toggle: Before/After wipe vs Auto-recorded timelapse */}
      <div className={styles.revealTabs}>
        <button
          type="button"
          className={`${styles.revealTab} ${viewMode === 'compare' ? styles.revealTabActive : ''}`}
          onClick={() => {
            setViewMode('compare');
            audio.playTap();
          }}
        >
          Before & after
        </button>
        <button
          type="button"
          className={`${styles.revealTab} ${viewMode === 'timelapse' ? styles.revealTabActive : ''}`}
          onClick={() => {
            setViewMode('timelapse');
            setFrameIndex(0);
            setIsPlaying(true);
            audio.playTap();
          }}
        >
          Timelapse ({frames.length} frames)
        </button>
      </div>

      {/* Architectural pullback facade frame */}
      <div className={styles.pullbackBuilding} style={{ backgroundColor: facade.limestoneColor }}>
        <div className={styles.streetPlaque}>
          <span className={styles.plaqueLine}>{facade.street}</span>
        </div>

        <div className={styles.pullbackWallFrame}>
          {viewMode === 'compare' ? (
            <div className={styles.compareContainer}>
              <img src={afterDataUrl} alt="Restored Lisbon tiled facade" className={styles.compareImg} />
              <div
                className={styles.compareBeforeClip}
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              >
                <img src={beforeDataUrl} alt="Weathered facade before restoration" className={styles.compareImg} />
              </div>
              <div className={styles.compareDivider} style={{ left: `${sliderPct}%` }}>
                <div className={styles.compareHandle} aria-hidden="true">
                  ↔
                </div>
              </div>
              <span className={styles.compareTagLeft}>Before</span>
              <span className={styles.compareTagRight}>Restored</span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPct}
                onChange={e => setSliderPct(Number(e.target.value))}
                className={styles.compareRangeInput}
                aria-label="Slide to compare before and after restoration"
              />
            </div>
          ) : (
            <div className={styles.timelapseContainer}>
              <img
                src={frames[frameIndex] ?? afterDataUrl}
                alt={`Restoration timelapse step ${frameIndex + 1} of ${frames.length}`}
                className={styles.compareImg}
              />
              <div className={styles.timelapseHud}>
                <button
                  type="button"
                  className={styles.timelapseBtn}
                  onClick={() => setIsPlaying(p => !p)}
                  aria-label={isPlaying ? 'Pause timelapse' : 'Play timelapse'}
                >
                  {isPlaying ? <PauseIcon width={13} height={13} /> : <PlayIcon width={13} height={13} />}
                </button>
                <span className={styles.timelapseCounter}>
                  Step {frameIndex + 1}/{frames.length}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Passport-inspired Conservation Keepsake Card */}
      <div className={styles.passportCard}>
        <div className={styles.passportTop}>
          <div>
            <p className={styles.passportCode}>LISBOA · CONSERVATION STAMP · NO. 014</p>
            <h3 className={styles.passportStreet}>{facade.street}</h3>
            <p className={styles.passportSub}>
              {facade.name} · {facade.year} · {facade.workshop}
            </p>
          </div>
          <div className={styles.rubberStamp} aria-label="Restaurado Lisboa seal">
            <span className={styles.stampTop}>RESTAURADO</span>
            <strong className={styles.stampCity}>LISBOA</strong>
            <span className={styles.stampPct}>{stats.cleanPct}% CLEAN</span>
          </div>
        </div>

        <div className={styles.passportStatsGrid}>
          <div className={styles.passportStat}>
            <span className={styles.statLabel}>Tiles gleaming</span>
            <strong className={styles.statValue}>
              {stats.tilesCleaned}/{stats.tilesTotal}
            </strong>
          </div>
          <div className={styles.passportStat}>
            <span className={styles.statLabel}>Lime mortar</span>
            <strong className={styles.statValue}>
              {stats.cracksMended}/{stats.cracksTotal} cracks
            </strong>
          </div>
          <div className={styles.passportStat}>
            <span className={styles.statLabel}>Street art</span>
            <strong className={styles.statValue}>
              {stats.pasteUpsKept} kept · {stats.pasteUpsPeeled} peeled
            </strong>
          </div>
          <div className={styles.passportStat}>
            <span className={styles.statLabel}>Time & strokes</span>
            <strong className={styles.statValue}>
              {formatDuration(stats.elapsedSeconds)} · {stats.strokes}
            </strong>
          </div>
        </div>

        {stats.tileRepainted && (
          <p className={styles.passportNote}>{stats.tileRepaintNote}</p>
        )}

        <div className={styles.passportSwatches}>
          {facade.palette.map(p => (
            <span key={p.hex} className={styles.swatchChip}>
              <span className={styles.swatchDot} style={{ backgroundColor: p.hex }} />
              {p.name}
            </span>
          ))}
        </div>

        <div className={styles.passportActions}>
          <button type="button" className={styles.primaryBtn} onClick={handleDownloadKeepsake}>
            <DownloadIcon width={15} height={15} />
            {downloaded ? 'Saved PNG keepsake' : 'Save keepsake card'}
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={onRestoreAnother}>
            Next Lisbon street
          </button>
          <button type="button" className={styles.ghostBtn} onClick={onReplayClean}>
            <ResetIcon width={14} height={14} />
            Clean again
          </button>
        </div>
      </div>
    </div>
  );
}
