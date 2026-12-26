import { useEffect, useRef, useState, type CSSProperties } from 'react';
import painting from '../../assets/images/listening-room/layer-painting.webp';
import sea from '../../assets/images/listening-room/layer-sea.webp';
import light from '../../assets/images/listening-room/layer-light.webp';
import candles from '../../assets/images/listening-room/layer-candles.webp';
import film from '../../assets/images/listening-room/layer-film.webp';
import childsPlay1 from '../../assets/images/listening-room/film-childs-play-1.webp';
import childsPlay2 from '../../assets/images/listening-room/film-childs-play-2.webp';
import childsPlay3 from '../../assets/images/listening-room/film-childs-play-3.webp';
import childsPlay4 from '../../assets/images/listening-room/film-childs-play-4.webp';
import noir1 from '../../assets/images/listening-room/film-noir-1.webp';
import noir2 from '../../assets/images/listening-room/film-noir-2.webp';
import noir3 from '../../assets/images/listening-room/film-noir-3.webp';
import noir4 from '../../assets/images/listening-room/film-noir-4.webp';
import ocean1 from '../../assets/images/listening-room/film-ocean-1.webp';
import ocean2 from '../../assets/images/listening-room/film-ocean-2.webp';
import ocean3 from '../../assets/images/listening-room/film-ocean-3.webp';
import ocean4 from '../../assets/images/listening-room/film-ocean-4.webp';
import desk from '../../assets/images/listening-room/sound-design.webp';
import { dots } from '../figure';
import { useReduced, held } from '../theme-hooks';
import type { RecordId } from './listening-room';
import styles from './listening-room.module.css';

/** What the room is made of under Ocean of Memories: the painting, then what code draws over it. */
const layers = [painting, sea, light, candles, film];

export function RoomLayers() {
  return (
    <div className={`${styles.layers} ${dots}`}>
      {layers.map((src, i) => <img key={src} src={src} alt="" loading="lazy" draggable={false} className={styles.layer} style={{ '--n': i } as CSSProperties} />)}
    </div>
  );
}

const films: Record<RecordId, string[]> = {
  ocean: [ocean1, ocean2, ocean3, ocean4],
  noir: [noir2, noir3, noir1, noir4],
  'childs-play': [childsPlay2, childsPlay1, childsPlay3, childsPlay4],
};
/** How long each shot stays up. */
const SHOT = 2200;

/** Shots from the film that's projected with a record, cut from one to the next while it's on screen. */
export function RecordFilm({ record }: { record: RecordId }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [shot, setShot] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || held()) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    setShot(0);
    if (!seen || reduced) return;
    const t = window.setInterval(() => setShot(n => (n + 1) % films[record].length), SHOT);
    return () => window.clearInterval(t);
  }, [seen, reduced, record]);
  return (
    <div ref={root} role="img" aria-label="Shots from the film that plays with the record" className="relative aspect-square bg-black">
      {films[record].map((src, i) => <img key={src} src={src} alt="" loading="lazy" data-on={i === shot ? '' : undefined} className={styles.frame} />)}
    </div>
  );
}

/** The tool the room's sound was mixed in, as it is. */
export function RoomMixer() {
  return <img src={desk} alt="" loading="lazy" className="block aspect-square w-full object-cover" />;
}
