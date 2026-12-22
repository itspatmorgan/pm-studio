// The maker's side of the street, in a local studio only. Build lists the designs people sent: the maker picks some,
// Nano Banana builds them, and each house is held until it's added to the street. Invites looks after the live street, and
// Replays plays a finished house's build again.
import { useEffect, useState } from 'react';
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
import { Note, PICTURE, Row, Section } from './MakerParts';
import styles from './MakerSheet.module.css';

interface MakerSheetProps {
  isMaker: boolean;
  onMaker: (isMaker: boolean) => void;
  /** Designs picked to build, being built, and built. A picked one is waiting. */
  queue: QueuedHouse[];
  /** The houses this run is building, or null while nothing is. */
  running: string[] | null;
  onRun: () => void;
  onRetry: (id: string) => void;
  onRemove: (queued: QueuedHouse) => void;
  onRestore: (queued: QueuedHouse) => void;
  onKeep: (queued: QueuedHouse) => void;
  /** Sent designs already picked or declined. */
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
/** At about 30 seconds a house. */
const time = (houses: number) => {
  const minutes = Math.ceil(houses / 2);
  return houses === 1 ? '30 seconds' : `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
};
const houses = (count: number) => `${count} ${count === 1 ? 'house' : 'houses'}`;
const SENT_ON = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const creditOf = (name?: string) => (name ? `By ${name}` : 'No name given');
const STEPS = { tile: 'Painting the tile', house: 'Photographing the house', night: 'Lighting the windows' };

/** What a design asks for beyond its name: the maker's own words, and colors. */
const asksFor = ({ subject, words, colors }: HouseChoice) =>
  [subject === 'own' && words.trim() && `“${words.trim()}”`, colors.length > 0 && `in ${inWords(colors.map(colorName))}`].filter(Boolean).join(' ');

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

  const ready = queue.filter(each => each.status === 'built');
  const inHand = queue.filter(each => each.status !== 'built');
  // One list, in the order they came, so picking a design doesn't move it. First, any that weren't sent by someone.
  const designs: { id: string; choice: HouseChoice; from: string; sent?: SentDesign; queued?: QueuedHouse }[] = [
    ...inHand
      .filter(each => !inbox.designs.some(sent => sent.id === each.from))
      .map(queued => ({ id: queued.id, choice: queued.choice, from: creditOf(queued.creatorName), queued })),
    ...inbox.designs.flatMap(sent => {
      const queued = inHand.find(each => each.from === sent.id);
      if (!queued && taken.includes(sent.id)) return [];
      return [{ id: sent.id, choice: sent.choice, from: `From ${sent.name || 'someone'}, ${SENT_ON.format(sent.sentAt)}`, sent, queued }];
    }),
  ];
  const picked = inHand.filter(each => each.status === 'waiting').length;
  const at = running && running.filter(id => queue.some(each => each.id === id && (each.status === 'built' || each.status === 'failed'))).length + 1;

  const discard = (queued: QueuedHouse, note: string) => {
    onRemove(queued);
    setUndo({ note, run: () => onRestore(queued) });
  };
  const decline = ({ sent, queued }: (typeof designs)[number]) => {
    if (!sent) return queued && discard(queued, 'Design declined');
    if (queued) onRemove(queued);
    onDecline(sent.id);
    setUndo({ note: 'Design declined', run: () => onUndecline(sent.id) });
  };
  const pick = ({ sent, queued }: (typeof designs)[number]) => {
    if (queued?.status === 'failed') onRetry(queued.id);
    else if (!queued) onTake(sent!);
    else if (sent) onRemove(queued);
    else discard(queued, 'Design declined');
  };
  const statusOf = (from: string, queued?: QueuedHouse) => {
    if (queued?.status === 'failed') return queued.error ?? 'It wasn’t built.';
    if (queued?.status === 'building') return `${STEPS[queued.step ?? 'tile']}…`;
    return queued && running?.includes(queued.id) ? 'Up next' : from;
  };

  // Out to the sheet's edges, so its scrollbar isn't over the buttons.
  const panel = '-mx-5 flex min-h-0 flex-col gap-6 overflow-y-auto overscroll-contain px-5 pt-4 pb-1';

  return (
    <div className="flex max-h-[min(600px,calc(100dvh-120px))] flex-col">
      <header className="flex items-center gap-2">
        <h2 className="flex-1 text-title-large text-on-surface">Maker</h2>
        <label className="flex cursor-pointer items-center gap-3 text-body-medium text-on-surface-variant">
          See it as a visitor
          <Switch checked={!isMaker} onCheckedChange={isVisitor => onMaker(!isVisitor)} />
        </label>
        <IconButton icon="close" label="Back to street" onClick={onClose} className="-mr-2" />
      </header>

      {!isMaker ? (
        <div className="pt-2">
          <Note>The street is as visitors see it. Turn this off to build.</Note>
        </div>
      ) : (
        <Tabs defaultValue="build" className="min-h-0">
          <TabList className="-mx-5 mt-1">
            <Tab value="build">Build</Tab>
            <Tab value="invites">Invites</Tab>
            <Tab value="replays">Replays</Tab>
          </TabList>

          <TabPanel value="build" className="flex min-h-0 flex-col">
            <div className={panel}>
              {ready.length > 0 && (
                <Section title="Ready to look at">
                  <Note>Add one to the street, and it goes live the next time you publish.</Note>
                  <ul>
                    {ready.map(each => (
                      <Row
                        key={each.id}
                        picture={<img src={each.house!.photoUrl} alt="" className={`${PICTURE} h-20`} />}
                        title={each.house!.title}
                        status={creditOf(each.creatorName)}
                      >
                        <Button variant="tonal" onClick={() => onKeep(each)}>
                          Add to street
                        </Button>
                        <IconButton
                          icon="delete"
                          label={`Discard ${each.house!.title}`}
                          className="min-[600px]:-mr-2"
                          onClick={() => discard(each, 'House discarded')}
                        />
                      </Row>
                    ))}
                  </ul>
                </Section>
              )}

              <Section title="Designs">
                {(inbox.note || !designs.length) && <Note>{inbox.note || 'Designs people send show up here.'}</Note>}
                <ul>
                  {designs.map(each => {
                    const { id, choice, from, queued } = each;
                    const name = houseName(choice);
                    const isBusy = queued?.status === 'building' || Boolean(queued && queued.status === 'waiting' && running?.includes(queued.id));
                    return (
                      <Row
                        key={id}
                        check={{ isChecked: isBusy || queued?.status === 'waiting', isBusy, onChange: () => pick(each) }}
                        picture={
                          <DesignPicture choice={choice} className={`${PICTURE} h-14 ${queued?.status === 'building' ? styles.building : ''}`} />
                        }
                        title={name}
                        asks={asksFor(choice)}
                        status={statusOf(from, queued)}
                        isAlert={queued?.status === 'failed'}
                      >
                        {!isBusy && <IconButton icon="close" label={`Decline ${name}`} className="-mr-2" onClick={() => decline(each)} />}
                      </Row>
                    );
                  })}
                </ul>
              </Section>
            </div>
            {(designs.length > 0 || running) && (
              <footer className="-mx-5 flex shrink-0 items-center justify-between gap-4 border-t border-outline-variant px-5 pt-4">
                <Note>
                  {running
                    ? `Building ${at} of ${running.length}. Keep this page open.`
                    : picked
                      ? `${houses(picked)}, about ${cost(picked)} and ${time(picked)}`
                      : 'Pick the designs to build.'}
                </Note>
                <Button icon="construction" disabled={Boolean(running) || !picked} onClick={onRun}>
                  {running ? 'Building…' : 'Build'}
                </Button>
              </footer>
            )}
          </TabPanel>

          <TabPanel value="invites" className={panel}>
            <LiveStreet address={address} />
          </TabPanel>

          <TabPanel value="replays" className={panel}>
            <section className="flex flex-col gap-2">
              <Note>{built.length ? 'Watch a house being built again. It’s free, and nothing is sent.' : 'Houses you build can be played again here.'}</Note>
              <ul>
                {built.map(house => (
                  <Row key={house.id} picture={<img src={house.tileUrl} alt="" className={`${PICTURE} h-14`} />} title={house.title}>
                    <Button variant="text" icon="play_arrow" className="-mr-4" aria-label={`Play ${house.title}`} onClick={() => onReplay(house.id)}>
                      Play
                    </Button>
                  </Row>
                ))}
              </ul>
            </section>
          </TabPanel>
        </Tabs>
      )}

      {/* From md.comp.snackbar. */}
      {isMaker && undo && (
        <p role="status" className="mt-3 flex min-h-12 shrink-0 items-center justify-between rounded-xs bg-inverse-surface pr-2 pl-4 text-body-medium text-inverse-on-surface">
          {undo.note}
          <Button
            variant="text"
            className="text-inverse-primary"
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
