import { useState } from 'react';
import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

/** A house's lit windows, over its photo after dark. Fetched the first time it's night, then kept for the fades. */
export function Windows({ url, level, isNight, className }: { url: string; level: Level; isNight: boolean; className?: string }) {
  const [wasNight, setWasNight] = useState(isNight);
  if (isNight && !wasNight) setWasNight(true);
  if (!wasNight) return null;
  return (
    <div className={`${styles.windows} ${isNight ? styles.windowsLit : ''}`} aria-hidden="true">
      <div style={levelStyle(level)}>
        <img src={url} alt="" className={className ?? styles.windowsPhoto} draggable={false} />
      </div>
    </div>
  );
}
