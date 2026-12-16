// The tour: a short card for each tradition, oldest first, ending at the blank house. It moves on by itself until it's paused.
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import type { EraStory } from '../_data/eras';
import styles from './TourCard.module.css';

interface TourCardProps {
  eras: EraStory[];
  tiles: Record<string, string>;
  /** Which stop this is. The one after the last tradition is the blank house. */
  at: number;
  isPlaying: boolean;
  /** How long the walk here takes, in ms, before its time on screen starts. */
  walk: number;
  onGo: (at: number) => void;
  onPlay: (playing: boolean) => void;
  onTile: () => void;
  /** What the blank house's button says, and does. */
  designLabel: string;
  onDesign: () => void;
  onClose: () => void;
}

/** How long each stop stays, in ms: enough to read it, then look. */
const STAY = 10_000;

export function TourCard({ eras, tiles, at, isPlaying, walk, onGo, onPlay, onTile, designLabel, onDesign, onClose }: TourCardProps) {
  const era = eras[at];

  return (
    <section className={styles.card} aria-label="Tour of the street">
      <div className={styles.stop} aria-live={isPlaying ? 'off' : 'polite'}>
        {era && (
          <button type="button" className={styles.tile} onClick={onTile} aria-label={`See the ${era.name} tile up close`} title="See the tile up close">
            <img src={tiles[era.id]} alt="" draggable={false} />
          </button>
        )}
        <div>
          <p className={styles.when}>{era ? era.period : 'Today'}</p>
          <h2>{era ? era.name : 'The next house is yours'}</h2>
        </div>
        <IconButton icon="close" label="End the tour" className={styles.close} onClick={onClose} />
      </div>
      <p className={styles.story}>{era ? `${era.inShort} ${era.lookFor}` : 'Five centuries of tiles, and one house still blank.'}</p>
      <div className={styles.controls}>
        <ol className={styles.progress} aria-label={era ? `Stop ${at + 1} of ${eras.length}` : 'The end of the tour'}>
          {eras.map((each, i) => (
            <li key={each.id} className={i < at ? styles.seen : ''}>
              {i === at && (
                <span
                  key={at}
                  style={{ animationDuration: `${STAY}ms`, animationDelay: `${walk}ms`, animationPlayState: isPlaying ? 'running' : 'paused' }}
                  onAnimationEnd={() => onGo(at + 1)}
                />
              )}
            </li>
          ))}
        </ol>
        <IconButton icon="arrow_back" label="Back" disabled={at === 0} onClick={() => onGo(at - 1)} />
        {era ? (
          <>
            <IconButton icon={isPlaying ? 'pause' : 'play_arrow'} label={isPlaying ? 'Pause the tour' : 'Play the tour'} onClick={() => onPlay(!isPlaying)} />
            <IconButton variant="tonal" icon="arrow_forward" label="Next" onClick={() => onGo(at + 1)} />
          </>
        ) : (
          <Button icon="format_paint" onClick={onDesign}>
            {designLabel}
          </Button>
        )}
      </div>
    </section>
  );
}
