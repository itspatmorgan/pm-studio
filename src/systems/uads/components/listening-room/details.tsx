import type { CSSProperties } from 'react';
import painting from '../../assets/images/listening-room/layer-painting.webp';
import tower from '../../assets/images/listening-room/layer-tower.webp';
import light from '../../assets/images/listening-room/layer-light.webp';
import candles from '../../assets/images/listening-room/layer-candles.webp';
import film from '../../assets/images/listening-room/layer-film.webp';
import choosing from '../../assets/hosted-media/listening-room/choosing.mp4';
import choosingStill from '../../assets/images/listening-room/choosing.webp';
import mixing from '../../assets/hosted-media/listening-room/mixing.mp4';
import mixingStill from '../../assets/images/listening-room/mixing.webp';
import { dots } from '../figure';
import { Loop } from '../film';
import styles from './listening-room.module.css';

/** What the tower by the sea is made of: the room and the tower, both painted, then the light that code draws over them. */
const layers = [painting, tower, light, film, candles];

export function RoomLayers() {
  return (
    <div className={`${styles.layers} ${dots}`}>
      {layers.map((src, i) => <img key={src} src={src} alt="" loading="lazy" draggable={false} className={styles.layer} style={{ '--n': i } as CSSProperties} />)}
    </div>
  );
}

/** Choosing what to play: the records on the wall, one turned over to read, then put on. */
export function ChoosingARecord() {
  return <Loop whole src={choosing} poster={choosingStill} label="A record is picked from the wall and turned over, and its back shows what each instrument controls in the room. Then it flies to the player, and the walls begin to turn to stone" className="aspect-square object-cover" />;
}

/** The mixing desk open over the room. The film goes dark as its instrument is turned down, and the skylight opens as its own goes up. */
export function MixingTheRoom() {
  return <Loop whole src={mixing} poster={mixingStill} label="Faders on a mixing desk being moved. The film on the wall fades as the guitar is turned down, and the skylight brightens as the room is turned up" className="aspect-square object-cover" />;
}
