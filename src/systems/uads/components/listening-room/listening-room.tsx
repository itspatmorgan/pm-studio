import { useEffect, useRef, useState, type ReactNode } from 'react';
import day from '../../assets/images/listening-room/room-day.webp';
import childsPlay from '../../assets/images/listening-room/room-childs-play.webp';
import noir from '../../assets/images/listening-room/room-noir.webp';
import ocean from '../../assets/images/listening-room/room-ocean.webp';
import childsPlayTurns from '../../assets/images/listening-room/turns-childs-play.webp';
import noirTurns from '../../assets/images/listening-room/turns-noir.webp';
import oceanTurns from '../../assets/images/listening-room/turns-ocean.webp';
import childsPlayFilm from '../../assets/hosted-media/listening-room/room-childs-play.mp4';
import noirFilm from '../../assets/hosted-media/listening-room/room-noir.mp4';
import oceanFilm from '../../assets/hosted-media/listening-room/room-ocean.mp4';
import childsPlaySleeve from '../../assets/images/listening-room/sleeve-childs-play.webp';
import noirSleeve from '../../assets/images/listening-room/sleeve-noir.webp';
import oceanSleeve from '../../assets/images/listening-room/sleeve-ocean.webp';
import { pick } from '../button';
import { Caption } from '../figure';
import { Loop } from '../film';
import { useReduced, held } from '../theme-hooks';
import styles from './listening-room.module.css';

// The Unknown Arts Listening Room, silent: the room by day, and the place each of its three records turns it into. The films are taken
// in the room itself. It's daylight when you come to it, then the records go on one after another and it turns with each, as the real one does.

export type RecordId = 'ocean' | 'noir' | 'childs-play';
type Room = RecordId | 'day';

/** `src` is the place it ends as. `turns` is the picture its film begins on: still the room, with the lights down. */
const rooms: Record<Room, { src: string; turns?: string; film?: string; says: string }> = {
  day: { src: day, says: 'The room by day' },
  ocean: { src: ocean, turns: oceanTurns, film: oceanFilm, says: 'A tower by the sea' },
  noir: { src: noir, turns: noirTurns, film: noirFilm, says: 'A hideout at night' },
  'childs-play': { src: childsPlay, turns: childsPlayTurns, film: childsPlayFilm, says: 'The end of a pier' },
};
/** Where in each film, in seconds, the room has finished turning. It goes on from there for as long as the record's on. */
const THERE = 6;
// Named for where they take the room. Nobody here knows the songs yet.
const sleeves: { id: RecordId; name: string; src: string }[] = [
  { id: 'ocean', name: 'A tower by the sea', src: oceanSleeve },
  { id: 'noir', name: 'A hideout at night', src: noirSleeve },
  { id: 'childs-play', name: 'The end of a pier', src: childsPlaySleeve },
];
/** The room under its first record, for a small picture of it. */
export const roomPicture = rooms.ocean.src;
/** The room by day, then under each record, and round again. */
const ORDER: (RecordId | null)[] = [null, 'ocean', 'noir', 'childs-play'];
/** How long the room stays as it is by day, and then with each record on, in milliseconds. */
const BY_DAY = 2400;
const UNDER_ONE = 10400;

export function ListeningRoom({ record, onRecord, opens }: { /** The record that's on, or none. */ record: RecordId | null; onRecord: (record: RecordId | null) => void; /** The way into the real one, in its corner. */ opens?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const on: Room = record ?? 'day';
  // The room it's changing from stays whole under the one that's coming, so the light goes straight from one to the other.
  const [shown, setShown] = useState<{ now: Room; was: Room }>({ now: on, was: on });
  if (shown.now !== on) setShown({ now: on, was: shown.now });

  // They play through by themselves while the room's on screen, until somebody picks one. That one stays.
  const [seen, setSeen] = useState(false);
  const [picked, setPicked] = useState(false);
  // Held still, or with less motion asked for, it's shown already turned.
  const [holds, setHolds] = useState(false);
  const still = (id: Room) => (reduced || holds ? undefined : rooms[id].turns) ?? rooms[id].src;
  const put = useRef(onRecord);
  put.current = onRecord;
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (held()) {
      setHolds(true);
      return put.current('ocean');
    }
    const watch = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    // With less motion asked for, one goes on and that's all.
    if (!seen || picked || (reduced && record)) return;
    const next = ORDER[(ORDER.indexOf(record) + 1) % ORDER.length];
    const wait = window.setTimeout(() => put.current(next), record ? UNDER_ONE : BY_DAY);
    return () => window.clearTimeout(wait);
  }, [seen, picked, reduced, record]);

  /** Looks a little toward the pointer, as turning your head does. */
  const look = (x: number, y: number) => {
    if (view.current) view.current.style.transform = `translate(${(-x * 2.4).toFixed(2)}%, ${(-y * 2.4).toFixed(2)}%) scale(1.05)`;
  };
  return (
    <figure>
      {/* The edge is out here, so what's in the corner sits inside it. */}
      <div className="relative border border-(--line)">
        <div
          ref={stage}
          className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]"
          onPointerMove={e => {
            if (e.pointerType !== 'mouse' || reduced) return;
            const box = e.currentTarget.getBoundingClientRect();
            look((e.clientX - box.left) / box.width * 2 - 1, (e.clientY - box.top) / box.height * 2 - 1);
          }}
          onPointerLeave={() => look(0, 0)}
        >
          <div ref={view} role="img" aria-label={rooms[on].says} className={styles.view}>
            {(Object.keys(rooms) as Room[]).map(id => (
              // Once it's all the way up, the one under it can stop.
              <div key={id} data-room={id === shown.was ? 'was' : id === shown.now ? 'now' : undefined} onAnimationEnd={() => setShown(s => ({ ...s, was: s.now }))} className={styles.room}>
                <img src={still(id)} alt="" loading="lazy" draggable={false} className="absolute inset-0 size-full max-w-none object-cover" />
                {rooms[id].film && (id === shown.now || id === shown.was) && <Loop whole src={rooms[id].film} poster={still(id)} from={THERE} label="" className="absolute inset-0 h-full object-cover" />}
              </div>
            ))}
          </div>
        </div>
        {opens}
      </div>
      <Caption
        controls={
          <span role="group" aria-label="Put a record on" className="flex gap-2.5">
            {sleeves.map(s => (
              <button
                key={s.id}
                type="button"
                aria-label={s.name}
                title={s.name}
                aria-pressed={record === s.id}
                onClick={() => {
                  setPicked(true);
                  // The one that's on comes off again.
                  onRecord(record === s.id ? null : s.id);
                }}
                className={`${pick} size-14!`}
              >
                <img src={s.src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            ))}
          </span>
        }
      >
        {rooms[on].says}
      </Caption>
    </figure>
  );
}
