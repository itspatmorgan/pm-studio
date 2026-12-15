import { useEffect, useState } from 'react';
import signPainted from '../assets/street-sign.jpg';
import signBlank from '../assets/street-sign-blank.jpg';
import styles from './StreetApp.module.css';

export { signPainted };

/** The sweep of the brush over each word and the flourish, in the photograph's own pixels (960 × 1280). */
const STROKES = [
  { d: 'M 335 525 Q 460 505 605 520', width: 170 },
  { d: 'M 405 642 Q 480 634 565 642', width: 78 },
  { d: 'M 235 738 Q 450 726 725 736', width: 136 },
  { d: 'M 365 828 Q 480 792 650 824', width: 64 },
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
    <h1 className={styles.signFrame}>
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
                    style={{ animationDelay: `${[0.5, 1.25, 1.65, 2.85][i]}s`, animationDuration: `${[0.75, 0.4, 1.2, 0.45][i]}s` }}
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
  );
}
