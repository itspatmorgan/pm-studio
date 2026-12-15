import { useId } from 'react';
import styles from './StreetApp.module.css';

/** Where one house meets the next: the drainpipe between them, and the street lamp that lights them both. */
export function PartyWall() {
  const id = useId();
  return (
    <>
      <div className={styles.partyWallJoint} aria-hidden="true">
        <div className={styles.downspoutPipe} />
        <span className={styles.pipeBracket} />
        <span className={styles.pipeBracket} />
        <span className={styles.pipeBracket} />
        <span className={styles.pipeBracket} />
        <span className={styles.pipeBracket} />
      </div>
      <div className={styles.lamp} aria-hidden="true">
        <svg viewBox="0 0 120 210" className={styles.lantern}>
          <defs>
            <linearGradient id={`${id}-iron`} x1="0" x2="1">
              <stop offset="0" stopColor="#6d736d" />
              <stop offset="0.28" stopColor="#363b38" />
              <stop offset="1" stopColor="#141716" />
            </linearGradient>
            <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4f1e6" stopOpacity="0.82" />
              <stop offset="0.5" stopColor="#b9bdb6" stopOpacity="0.6" />
              <stop offset="1" stopColor="#6f756f" stopOpacity="0.66" />
            </linearGradient>
            <radialGradient id={`${id}-flame`} cx="0.5" cy="0.55" r="0.62">
              <stop offset="0" stopColor="#fffbe9" />
              <stop offset="0.38" stopColor="#ffe3a0" />
              <stop offset="1" stopColor="#f2a343" />
            </radialGradient>
          </defs>
          <g fill="none" stroke={`url(#${id}-iron)`} strokeWidth="4.5" strokeLinecap="round">
            <path d="M 60 56 C 40 56 30 42 38 31 C 45 22 56 30 49 38" />
            <path d="M 60 56 C 80 56 90 42 82 31 C 75 22 64 30 71 38" />
          </g>
          <g fill={`url(#${id}-iron)`}>
            <rect x="53" y="4" width="14" height="58" rx="5" />
            <circle cx="60" cy="68" r="6" />
            <path d="M 49 84 Q 60 66 71 84 Z" />
            <path d="M 24 107 Q 42 100 47 83 H 73 Q 78 100 96 107 Z" />
          </g>
          <path d="M 30 110 H 90 L 75 178 H 45 Z" fill={`url(#${id}-glass)`} />
          <path d="M 30 110 H 90 L 75 178 H 45 Z" fill={`url(#${id}-flame)`} className={styles.flame} />
          <g fill="none" stroke={`url(#${id}-iron)`} strokeWidth="3.4" strokeLinejoin="round">
            <path d="M 30 110 H 90 L 75 178 H 45 Z" />
            <path d="M 47.5 110 L 53 178 M 72.5 110 L 67 178" strokeWidth="2.2" />
          </g>
          <g fill={`url(#${id}-iron)`}>
            <rect x="23" y="105" width="74" height="6" rx="2" />
            <rect x="42" y="176" width="36" height="6" rx="2" />
            <path d="M 46 182 H 74 Q 70 194 60 196 Q 50 194 46 182 Z" />
            <circle cx="60" cy="200" r="4.5" />
          </g>
        </svg>
      </div>
    </>
  );
}
