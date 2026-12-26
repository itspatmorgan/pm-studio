import { useEffect, useRef, useState, type ReactNode } from 'react';
import day from '../../assets/images/listening-room/room-day.webp';
import childsPlay from '../../assets/images/listening-room/room-childs-play.webp';
import noir from '../../assets/images/listening-room/room-noir.webp';
import ocean from '../../assets/images/listening-room/room-ocean.webp';
import childsPlaySleeve from '../../assets/images/listening-room/sleeve-childs-play.webp';
import noirSleeve from '../../assets/images/listening-room/sleeve-noir.webp';
import oceanSleeve from '../../assets/images/listening-room/sleeve-ocean.webp';
import { pick } from '../button';
import { Caption } from '../figure';
import { useReduced, held } from '../theme-hooks';
import styles from './listening-room.module.css';

// The Unknown Arts Listening Room, silent: the room as it is by day, and as each of its three records leaves it. The pictures are taken
// in the room itself. It's daylight when you come to it, then a record goes on and the room changes, as it does in the real one.

export type RecordId = 'ocean' | 'noir' | 'childs-play';
type Room = RecordId | 'day';

const rooms: Record<Room, { src: string; says: string }> = {
  day: { src: day, says: 'The room by day, before a record goes on' },
  ocean: { src: ocean, says: 'Ocean of Memories, and the room is under the sea' },
  noir: { src: noir, says: 'Noir, and it’s a wet night with neon outside' },
  'childs-play': { src: childsPlay, says: 'Child’s Play, and it’s the end of a sunny afternoon' },
};
const sleeves: { id: RecordId; name: string; src: string }[] = [
  { id: 'ocean', name: 'Ocean of Memories', src: oceanSleeve },
  { id: 'noir', name: 'Noir', src: noirSleeve },
  { id: 'childs-play', name: 'Child’s Play', src: childsPlaySleeve },
];
/** The room under its first record, for a small picture of it. */
export const roomPicture = rooms.ocean.src;
/** How long the room stays as it is by day once it's in view, before the first record goes on. */
const WAITS = 1100;

export function ListeningRoom({ record, onRecord, opens }: { /** The record that's on, or none. */ record: RecordId | null; onRecord: (record: RecordId | null) => void; /** The way into the real one, in its corner. */ opens?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const on: Room = record ?? 'day';
  // The room it's changing from stays whole under the one that's coming, so the light goes straight from one to the other.
  const [shown, setShown] = useState<{ now: Room; was: Room }>({ now: on, was: on });
  if (shown.now !== on) setShown({ now: on, was: shown.now });

  // The first record goes on by itself, once, unless somebody has already picked one.
  const touched = useRef(false);
  const put = useRef(onRecord);
  put.current = onRecord;
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let wait = 0;
    const first = () => {
      if (!touched.current) put.current('ocean');
      touched.current = true;
    };
    if (held()) return first();
    const watch = new IntersectionObserver(([e]) => {
      window.clearTimeout(wait);
      if (e.isIntersecting && !touched.current) wait = window.setTimeout(first, WAITS);
    }, { threshold: 0.6 });
    watch.observe(el);
    return () => {
      window.clearTimeout(wait);
      watch.disconnect();
    };
  }, []);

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
              <img key={id} src={rooms[id].src} alt="" loading="lazy" draggable={false} data-room={id === shown.was ? 'was' : id === shown.now ? 'now' : undefined} className={styles.room} />
            ))}
          </div>
        </div>
        {opens}
      </div>
      <Caption
        controls={
          <span role="group" aria-label="Records" className="flex gap-2.5">
            {sleeves.map(s => (
              <button
                key={s.id}
                type="button"
                aria-label={s.name}
                title={s.name}
                aria-pressed={record === s.id}
                onClick={() => {
                  touched.current = true;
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
