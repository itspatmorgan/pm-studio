import { useEffect, useRef, useState } from 'react';
import { Link } from '@module/prototypes';
import { LISBON_FACADES, type FacadeSpec } from '../_data/azulejos';
import { ArrowRightIcon, SunIcon } from './Icons';
import styles from './RestoreFacade.module.css';

type RepeatMode = 1 | 2 | 4;

interface TileSpecimenCanvasProps {
  facade: FacadeSpec;
  repeat: RepeatMode;
  lightAngleDeg: number;
}

function TileSpecimenCanvas({ facade, repeat, lightAngleDeg }: TileSpecimenCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const tileSize = W / repeat;
    const grout = repeat === 1 ? 0 : Math.max(2, tileSize * 0.032);
    const lightRad = (lightAngleDeg * Math.PI) / 180;

    ctx.fillStyle = facade.groutColor;
    ctx.fillRect(0, 0, W, W);

    for (let row = 0; row < repeat; row++) {
      for (let col = 0; col < repeat; col++) {
        const x = col * tileSize + grout * 0.5;
        const y = row * tileSize + grout * 0.5;
        const inner = tileSize - grout;

        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.rect(0, 0, inner, inner);
        ctx.clip();
        ctx.scale(inner / 100, inner / 100);
        facade.drawTile(ctx, col, row, 100, lightRad);
        ctx.restore();
      }
    }
  }, [facade, repeat, lightAngleDeg]);

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={480}
      className={styles.atlasCanvas}
      aria-label={`${facade.name} tile specimen (${repeat}x${repeat})`}
    />
  );
}

export function PatternAtlasApp() {
  const [repeat, setRepeat] = useState<RepeatMode>(2);
  const [lightAngleDeg, setLightAngleDeg] = useState(-130);

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.brandGroup}>
          <span className={styles.brandSeal} style={{ backgroundColor: '#1B468F' }}>
            AZ
          </span>
          <div>
            <h1 className={styles.brandTitle}>Portuguese Azulejo Atlas</h1>
            <p className={styles.brandSub}>Historical methods, modules & glazes behind Restore the Facade</p>
          </div>
        </div>

        <div className={styles.topControls}>
          <Link to="restore-the-facade" className={styles.headerLink}>
            Open game
            <ArrowRightIcon width={14} height={14} />
          </Link>
        </div>
      </header>

      <main className={styles.atlasContainer}>
        <section className={styles.atlasHero}>
          <div>
            <span className={styles.neighborhoodTag}>LISBOA · 1600 — 1960</span>
            <h2 className={styles.atlasTitle}>Five centuries of Lisbon facade tiles</h2>
            <p className={styles.atlasLead}>
              Inspect how Portuguese ceramic traditions shift from sculpted relief bevels to oiled-paper stencils and mid-century modernist geometry. Sweep the sunlight angle to test how glaze and relief react across the wall.
            </p>
          </div>

          <div className={styles.atlasControls}>
            <div className={styles.segmented} role="group" aria-label="Tile module repeat">
              {([1, 2, 4] as RepeatMode[]).map(mode => (
                <button
                  key={mode}
                  type="button"
                  className={`${styles.segBtn} ${repeat === mode ? styles.segBtnActive : ''}`}
                  onClick={() => setRepeat(mode)}
                >
                  {mode === 1 ? '1×1 tile' : mode === 2 ? '2×2 module' : '4×4 wall'}
                </button>
              ))}
            </div>

            <label className={styles.lightSliderPill}>
              <SunIcon width={14} height={14} />
              <span>Atlantic sun</span>
              <input
                type="range"
                min={-180}
                max={180}
                value={lightAngleDeg}
                onChange={e => setLightAngleDeg(Number(e.target.value))}
              />
            </label>
          </div>
        </section>

        <section className={styles.atlasGrid} aria-label="Portuguese tile specimens">
          {LISBON_FACADES.map(facade => (
            <article key={facade.id} className={styles.atlasCard}>
              <div className={styles.atlasCanvasWrap}>
                <TileSpecimenCanvas
                  facade={facade}
                  repeat={repeat}
                  lightAngleDeg={lightAngleDeg}
                />
              </div>

              <div className={styles.atlasCardBody}>
                <div>
                  <span className={styles.fieldNoteTag}>
                    {facade.year} · {facade.moduleLabel}
                  </span>
                  <h3 className={styles.atlasCardTitle}>{facade.name}</h3>
                  <p className={styles.atlasCardMeta}>
                    {facade.technique} · {facade.workshop}
                  </p>
                </div>

                <p className={styles.atlasCardDesc}>{facade.historicalNote}</p>

                <div className={styles.passportSwatches}>
                  {facade.palette.map(swatch => (
                    <span
                      key={swatch.hex}
                      className={styles.swatchChip}
                      title={`${swatch.name} — ${swatch.mineral}`}
                    >
                      <span className={styles.swatchDot} style={{ backgroundColor: swatch.hex }} />
                      {swatch.name}
                    </span>
                  ))}
                </div>

                <div className={styles.atlasFooter}>
                  <span className={styles.fieldNoteWorkshop}>{facade.street}</span>
                  <Link
                    to={`restore-the-facade?facade=${facade.id}`}
                    className={styles.miniPill}
                  >
                    Restore
                    <ArrowRightIcon width={12} height={12} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
