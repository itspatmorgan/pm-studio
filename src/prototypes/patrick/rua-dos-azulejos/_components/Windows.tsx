import { type Level, levelStyle } from '../_lib/level';
import styles from './StreetApp.module.css';

/** A house's lit windows, over its photo after dark. Only fetched when it's night. */
export function Windows({ url, level, isNight, className }: { url: string; level: Level; isNight: boolean; className?: string }) {
  if (!isNight) return null;
  return (
    <div className={styles.windows} aria-hidden="true">
      <div style={levelStyle(level)}>
        <img src={url} alt="" className={className ?? styles.windowsPhoto} draggable={false} />
      </div>
    </div>
  );
}
