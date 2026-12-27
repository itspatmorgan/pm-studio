// The tour's card. At each tradition's house it sits under the tile, and it stays while you walk on to the next.
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import type { EraStory } from '../_data/eras';
import styles from './TourCard.module.css';

interface TourCardProps {
  stops: EraStory[];
  /** Which stop this is. The one after the last house is the lookout. */
  at: number;
  onGo: (at: number) => void;
  /** What the blank house's button says, and does. */
  designLabel: string;
  onDesign: () => void;
  onClose: () => void;
}

export function TourCard({ stops, at, onGo, designLabel, onDesign, onClose }: TourCardProps) {
  const era = stops[at];

  return (
    <section className={styles.card} aria-label="Tour of the street">
      <header className={styles.header}>
        <div key={at} className={styles.arrives}>
          <p className={`${styles.when} text-body-medium`}>{era ? era.period : 'The end of the street'}</p>
          <h2 className="text-title-large">{era ? era.name : 'Five centuries of tiles'}</h2>
        </div>
        <IconButton icon="close" label="End the tour" className={styles.close} onClick={onClose} />
      </header>
      <p key={at} className={`${styles.story} ${styles.arrives} text-body-medium`} aria-live="polite">
        {era ? `${era.inShort} ${era.lookFor}` : 'Back at the start, one house is still blank. The next one is yours.'}
      </p>
      <div className={styles.controls}>
        <ol className={styles.progress} aria-label={era ? `Stop ${at + 1} of ${stops.length}` : 'The end of the tour'}>
          {stops.map((stop, i) => (
            <li key={stop.id} className={i <= at ? styles.seen : ''} />
          ))}
        </ol>
        <IconButton icon="arrow_back" label="Back" disabled={at === 0} onClick={() => onGo(at - 1)} />
        {era ? (
          <Button onClick={() => onGo(at + 1)}>{at < stops.length - 1 ? 'Next house' : 'Finish'}</Button>
        ) : (
          <Button icon="format_paint" onClick={onDesign}>
            {designLabel}
          </Button>
        )}
      </div>
    </section>
  );
}
