import { useEffect, useState } from 'react';
import signPainted from '../assets/street-sign.jpg';
import signBlank from '../assets/street-sign-blank.jpg';
import { levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

export { signPainted };

/** One sweep of the brush per word, in the photograph's own pixels (960 × 1280). The last takes in the flourish. */
const STROKES = [
  { d: 'M 335 525 Q 460 505 605 520', width: 170, delay: 0.5, duration: 0.75 },
  { d: 'M 405 642 Q 480 634 565 642', width: 78, delay: 1.35, duration: 0.45 },
  { d: 'M 235 768 Q 450 758 725 766', width: 208, delay: 1.9, duration: 1.2 },
];

// A canvas, document or cover holds a view still, so there the sign is already painted.
const isEmbedded = () => document.documentElement.dataset.previewSurface === 'embed';

/** The first wall on the street: its name on a tile panel, as Lisbon signs its streets, painted as you arrive. */
export function StreetSign({ arriving }: { arriving: boolean }) {
  const [stage, setStage] = useState<'waiting' | 'painting' | 'painted'>(() =>
    arriving && !isEmbedded() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'waiting' : 'painted',
  );

  useEffect(() => {
    if (stage !== 'waiting') return undefined;
    let live = true;
    const pictures = [signBlank, signPainted].map(src => Object.assign(new Image(), { src }).decode());
    Promise.all(pictures).then(
      () => live && setStage('painting'),
      () => live && setStage('painted'),
    );
    return () => {
      live = false;
    };
  }, [stage]);

  return (
    <div className={styles.housePhotoFrame}>
    <h1 className={styles.signFrame} style={levelStyle({ roof: 42, ground: 1190 })}>
      <img
        src={stage === 'painted' ? signPainted : signBlank}
        alt="Rua dos Azulejos"
        className={styles.housePhoto}
        draggable={false}
      />
      {stage === 'painting' && (
        <svg className={styles.signPaint} viewBox="0 0 960 1280" aria-hidden="true">
          <defs>
            <filter id="sign-brush-edge" filterUnits="userSpaceOnUse" x="0" y="0" width="960" height="1280">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <mask id="sign-brush" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="1280">
              <g filter="url(#sign-brush-edge)" fill="none" stroke="#fff">
                {STROKES.map((stroke, i) => (
                  <path
                    key={stroke.d}
                    d={stroke.d}
                    strokeWidth={stroke.width}
                    pathLength={1}
                    className={styles.signStroke}
                    style={{ animationDelay: `${stroke.delay}s`, animationDuration: `${stroke.duration}s` }}
                    onAnimationEnd={i === STROKES.length - 1 ? () => setStage('painted') : undefined}
                  />
                ))}
              </g>
            </mask>
          </defs>
          <image href={signPainted} width="960" height="1280" mask="url(#sign-brush)" />
        </svg>
      )}
    </h1>
    </div>
  );
}
