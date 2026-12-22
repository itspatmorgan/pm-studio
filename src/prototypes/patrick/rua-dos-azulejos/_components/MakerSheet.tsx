// The maker's side of the street, in a local studio only. Build takes designs from the street to a queue, builds them with
// Nano Banana, and holds each house until it's added to the street. Invites looks after the live street, and Replays plays
// a finished house's build again.
import { type ReactNode, useEffect, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { Switch } from '@/systems/material/components/switch';
import { Tab, TabList, TabPanel, Tabs } from '@/systems/material/components/tabs';
import { colorName, inWords } from '../_data/colors';
import { type HouseChoice, houseName } from '../_data/houseChoice';
// Read here, not in the street: a design sent while the studio runs adds a file, and only this sheet reloads for it.
import { INBOX, type SentDesign, wholeInbox } from '../_data/inbox';
import { CENTS_A_HOUSE } from '../_lib/houseBuilder';
import type { QueuedHouse } from '../_lib/useHouseQueue';
import { DesignPicture } from './DesignPicture';
import { LiveStreet } from './LiveStreet';
import styles from './MakerSheet.module.css';

interface MakerSheetProps {
  isMaker: boolean;
  onMaker: (isMaker: boolean) => void;
  queue: QueuedHouse[];
  /** The houses this run is building, or null while nothing is. */
  running: string[] | null;
  onRun: () => void;
  onRetry: (id: string) => void;
  onRemove: (queued: QueuedHouse) => void;
  onRestore: (queued: QueuedHouse) => void;
  onKeep: (queued: QueuedHouse) => void;
  onDesign: () => void;
  /** The house designed on the blank house, while there is one. */
  design: HouseChoice | null;
  onQueueDesign: () => void;
  /** Sent designs already queued or declined. */
  taken: string[];
  onTake: (sent: SentDesign) => void;
  onDecline: (id: string) => void;
  onUndecline: (id: string) => void;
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
const houses = (count: number) => `${count} ${count === 1 ? 'house' : 'houses'}`;
const SENT_ON = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const creditOf = (name?: string) => (name ? `By ${name}` : 'No name given');
const STEPS = { tile: 'Painting the tile', house: 'Photographing the house', night: 'Lighting the windows' };

/** What a design asks for beyond its name: the maker's own words, and colors. */
const asksFor = ({ subject, words, colors }: HouseChoice) =>
  [subject === 'own' && words.trim() && `“${words.trim()}”`, colors.length > 0 && `in ${inWords(colors.map(colorName))}`].filter(Boolean).join(' ');

function Row({ picture, title, asks, status, isAlert, children }: { picture: ReactNode; title: string; asks?: string; status?: string; isAlert?: boolean; children?: ReactNode }) {
  return (
    <li className={styles.row}>
      {picture}
      <span className={styles.words}>
        <strong>{title}</strong>
        {asks && <small>{asks}</small>}
        {status && (
          <small role={isAlert ? 'alert' : undefined} className={isAlert ? styles.failed : undefined}>
            {status}
          </small>
        )}
      </span>
      <span className={styles.rowActions}>{children}</span>
    </li>
  );
}

export function MakerSheet({
  isMaker,
  onMaker,
  queue,
  running,
  onRun,
  onRetry,
  onRemove,
  onRestore,
  onKeep,
  onDesign,
  design,
  onQueueDesign,
  taken,
  onTake,
  onDecline,
  onUndecline,
  built,
  onReplay,
  address,
  onClose,
}: MakerSheetProps) {
  const [inbox, setInbox] = useState({ designs: INBOX, note: 'Checking for new designs…' });
  const [undo, setUndo] = useState<{ note: string; run: () => void } | null>(null);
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
  const ready = queue.filter(each => each.status === 'built');
  const line = queue.filter(each => each.status !== 'built');
  const waiting = line.filter(each => each.status === 'waiting').length;

  const remove = (queued: QueuedHouse, note: string) => {
    onRemove(queued);
    setUndo({ note, run: () => onRestore(queued) });
  };
  const statusOf = ({ id, status, step, error, creatorName }: QueuedHouse) => {
    if (status === 'failed') return error ?? 'It wasn’t built.';
    if (status === 'building') return `${STEPS[step ?? 'tile']}…`;
    const by = creditOf(creatorName);
    return running ? `${by} · ${running.includes(id) ? 'Up next' : 'Not in this build'}` : by;
  };

  const replays = built.length ? (
    <section>
      <p className={styles.note}>Watch a house being built again. It’s free, and nothing is sent.</p>
      <ul>
        {built.map(house => (
          <Row key={house.id} picture={<img src={house.tileUrl} alt="" className={styles.picture} />} title={house.title}>
            <Button variant="text" icon="play_arrow" aria-label={`Play ${house.title}`} onClick={() => onReplay(house.id)}>
              Play
            </Button>
          </Row>
        ))}
      </ul>
    </section>
  ) : (
    <p className={styles.note}>Houses you build can be played again here.</p>
  );

  return (
    <div className={styles.sheet}>
      <header className={styles.header}>
        <h2>Maker</h2>
        <label className={styles.visitor}>
          See it as a visitor
          <Switch checked={!isMaker} onCheckedChange={isVisitor => onMaker(!isVisitor)} />
        </label>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </header>

      {!isMaker ? (
        <p className={styles.note}>The street is as visitors see it. Turn this off to build.</p>
      ) : (
        <Tabs defaultValue="build" className={styles.tabs}>
          <TabList>
            <Tab value="build">Build</Tab>
            <Tab value="invites">Invites</Tab>
            <Tab value="replays">Replays</Tab>
          </TabList>

          <TabPanel value="build" className={styles.panel}>
            {ready.length > 0 && (
              <section>
                <h3>Ready to look at</h3>
                <p className={styles.note}>Add one to the street, and it goes live the next time you publish.</p>
                <ul>
                  {ready.map(each => (
                    <Row
                      key={each.id}
                      picture={<img src={each.house!.photoUrl} alt="" className={styles.photo} />}
                      title={each.house!.title}
                      status={creditOf(each.creatorName)}
                    >
                      <Button onClick={() => onKeep(each)}>Add to street</Button>
                      <IconButton icon="delete" label={`Discard ${each.house!.title}`} onClick={() => remove(each, 'House discarded')} />
                    </Row>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h3>Queue</h3>
              {line.length === 0 ? (
                <p className={styles.note}>Nothing to build. Add a design from below.</p>
              ) : (
                <>
                  <ul>
                    {line.map(each => (
                      <Row
                        key={each.id}
                        picture={<DesignPicture choice={each.choice} className={`${styles.picture} ${each.status === 'building' ? styles.building : ''}`} />}
                        title={each.name}
                        asks={asksFor(each.choice)}
                        status={statusOf(each)}
                        isAlert={each.status === 'failed'}
                      >
                        {each.status === 'failed' && (
                          <Button variant="text" onClick={() => onRetry(each.id)}>
                            Queue again
                          </Button>
                        )}
                        {each.status !== 'building' && (
                          <IconButton icon="close" label={`Take ${each.name} out of the queue`} onClick={() => remove(each, 'Taken out of the queue')} />
                        )}
                      </Row>
                    ))}
                  </ul>
                  {(running || waiting > 0) && (
                    <div className={styles.build}>
                      <Button icon="construction" disabled={Boolean(running)} onClick={onRun}>
                        {running ? 'Building…' : `Build ${houses(waiting)} for about ${cost(waiting)}`}
                      </Button>
                      <p className={styles.note}>
                        {running
                          ? 'About 30 seconds each. You can close this, but keep the page open.'
                          : 'Nano Banana gets each design, paints its tile, then photographs the house by day and by night.'}
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>

            <section>
              <div className={styles.heading}>
                <h3>Designs</h3>
                {!design && (
                  <Button variant="text" icon="format_paint" onClick={onDesign}>
                    Design one
                  </Button>
                )}
              </div>
              <ul>
                {design && (
                  <Row
                    picture={<DesignPicture choice={design} className={styles.picture} />}
                    title={houseName(design)}
                    asks={asksFor(design)}
                    status="On the blank house now"
                  >
                    <Button variant="tonal" onClick={onQueueDesign}>
                      Add to queue
                    </Button>
                  </Row>
                )}
                {sent.map(each => (
                  <Row
                    key={each.id}
                    picture={<DesignPicture choice={each.choice} className={styles.picture} />}
                    title={houseName(each.choice)}
                    asks={asksFor(each.choice)}
                    status={`Sent by ${each.name || 'someone'}, ${SENT_ON.format(each.sentAt)}`}
                  >
                    <Button variant="tonal" onClick={() => onTake(each)}>
                      Add to queue
                    </Button>
                    <IconButton
                      icon="close"
                      label={`Decline ${houseName(each.choice)}`}
                      onClick={() => {
                        onDecline(each.id);
                        setUndo({ note: 'Design declined', run: () => onUndecline(each.id) });
                      }}
                    />
                  </Row>
                ))}
              </ul>
              {(inbox.note || (!sent.length && !design)) && (
                <p className={styles.note} role="status">
                  {inbox.note || 'No designs waiting.'}
                </p>
              )}
            </section>
          </TabPanel>

          <TabPanel value="invites" className={styles.panel}>
            <LiveStreet address={address} />
          </TabPanel>

          <TabPanel value="replays" className={styles.panel}>
            {replays}
          </TabPanel>
        </Tabs>
      )}

      {isMaker && undo && (
        <p className={styles.undo} role="status">
          {undo.note}
          <Button
            variant="text"
            onClick={() => {
              undo.run();
              setUndo(null);
            }}
          >
            Undo
          </Button>
        </p>
      )}
    </div>
  );
}
