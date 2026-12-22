// The maker's side of the street, in a local studio only: switches between what visitors see and building with Nano
// Banana, takes in designs visitors sent, works through a queue of houses, and plays a finished house's build again.
import { useEffect, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { Switch } from '@/systems/material/components/switch';
import { houseName } from '../_data/houseChoice';
// Read here, not in the street: a design sent while the studio runs adds a file, and only this sheet reloads for it.
import { INBOX, type SentDesign, wholeInbox } from '../_data/inbox';
import { CENTS_A_HOUSE } from '../_lib/houseBuilder';
import type { QueuedHouse } from '../_lib/useHouseQueue';
import { LiveStreet } from './LiveStreet';
import styles from './MakerSheet.module.css';

interface MakerSheetProps {
  isMaker: boolean;
  onMaker: (isMaker: boolean) => void;
  queue: QueuedHouse[];
  isRunning: boolean;
  onRun: () => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onKeep: (queued: QueuedHouse) => void;
  onDesign: () => void;
  /** Queues the house designed on the blank house, while there is one. */
  onQueueDesign: (() => void) | null;
  /** Sent designs already queued or declined. */
  taken: string[];
  onTake: (sent: SentDesign) => void;
  onDecline: (id: string) => void;
  /** Generated houses already on the street. */
  built: { id: string; title: string; tileUrl: string }[];
  onReplay: (id: string) => void;
  /** The street's own address, for invites. */
  address: string;
  onClose: () => void;
}

const cost = (houses: number) => {
  const cents = houses * CENTS_A_HOUSE;
  return cents < 100 ? `${cents}¢` : `$${(cents / 100).toFixed(2)}`;
};
const SENT_ON = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const STATUS = { waiting: 'Waiting', building: 'Building, about 30 seconds', built: 'Ready to look at', failed: 'Not built' };

export function MakerSheet({
  isMaker,
  onMaker,
  queue,
  isRunning,
  onRun,
  onRetry,
  onRemove,
  onKeep,
  onDesign,
  onQueueDesign,
  taken,
  onTake,
  onDecline,
  built,
  onReplay,
  address,
  onClose,
}: MakerSheetProps) {
  const [inbox, setInbox] = useState({ designs: INBOX, note: 'Checking for new designs…' });
  useEffect(() => {
    if (!isMaker) return;
    let isOpen = true;
    wholeInbox().then(
      designs => isOpen && setInbox({ designs, note: '' }),
      () => isOpen && setInbox({ designs: INBOX, note: 'Designs from the live site couldn’t be loaded.' }),
    );
    return () => {
      isOpen = false;
    };
  }, [isMaker]);
  const sent = inbox.designs.filter(each => !taken.includes(each.id));
  const waiting = queue.filter(house => house.status === 'waiting').length;
  return (
    <div className={styles.sheet}>
      <header className={styles.header}>
        <h2>Maker</h2>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </header>

      <label className={styles.mode}>
        <span>
          <strong>Build with Nano Banana</strong>
          <small>{isMaker ? 'On. Only this studio has it.' : 'Off. This is what visitors see.'}</small>
        </span>
        <Switch checked={isMaker} onCheckedChange={onMaker} />
      </label>

      {isMaker && (
        <section>
          <h3>Sent to the street</h3>
          <p className={styles.empty} role="status">
            {inbox.note || (sent.length ? 'Queue a design to build it, credited to whoever sent it.' : 'Nothing waiting.')}
          </p>
          <ul>
            {sent.map(each => (
              <li key={each.id} className={styles.row}>
                <span className={styles.words}>
                  <strong>{houseName(each.choice)}</strong>
                  <small>
                    {each.name ? `From ${each.name}` : 'No name given'}, {SENT_ON.format(each.sentAt)}
                    {each.words && ` · “${each.words}”`}
                  </small>
                </span>
                <Button variant="tonal" onClick={() => onTake(each)}>
                  Queue
                </Button>
                <IconButton icon="close" label={`Decline ${houseName(each.choice)}`} onClick={() => onDecline(each.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {isMaker && (
        <section>
          <h3>Queue</h3>
          {queue.length === 0 && (
            <p className={styles.empty}>Design a house on the blank house, queue it here, then build several at once.</p>
          )}
          <ul>
            {queue.map(queued => (
              <li key={queued.id} className={styles.row}>
                {queued.house ? (
                  <img src={queued.house.photoUrl} alt="" className={styles.photo} />
                ) : (
                  <span className={styles.photo} data-building={queued.status === 'building' || undefined} />
                )}
                <span className={styles.words}>
                  <strong>{queued.house?.title ?? queued.name}</strong>
                  <small role={queued.status === 'failed' ? 'alert' : undefined}>{queued.error ?? STATUS[queued.status]}</small>
                </span>
                {queued.status === 'built' && <Button onClick={() => onKeep(queued)}>Keep</Button>}
                {queued.status === 'failed' && (
                  <Button variant="text" onClick={() => onRetry(queued.id)}>
                    Try again
                  </Button>
                )}
                {queued.status !== 'building' && (
                  <IconButton icon="delete" label={`Remove ${queued.house?.title ?? queued.name}`} onClick={() => onRemove(queued.id)} />
                )}
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            {onQueueDesign ? (
              <Button variant="outlined" icon="add" onClick={onQueueDesign}>
                Queue the blank house’s design
              </Button>
            ) : (
              <Button variant="outlined" icon="format_paint" onClick={onDesign}>
                Design a house
              </Button>
            )}
            {(waiting > 0 || isRunning) && (
              <Button disabled={isRunning} onClick={onRun}>
                {isRunning ? 'Building…' : `Build ${waiting} for about ${cost(waiting)}`}
              </Button>
            )}
          </div>
        </section>
      )}

      {isMaker && <LiveStreet address={address} />}

      {built.length > 0 && (
        <section>
          <h3>Play a build again</h3>
          <p className={styles.empty}>Shows how a finished house was made. It’s free and works offline.</p>
          <ul>
            {built.map(house => (
              <li key={house.id} className={styles.row}>
                <img src={house.tileUrl} alt="" className={styles.tile} />
                <span className={styles.words}>
                  <strong>{house.title}</strong>
                </span>
                <Button variant="text" icon="play_arrow" onClick={() => onReplay(house.id)}>
                  Play
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
