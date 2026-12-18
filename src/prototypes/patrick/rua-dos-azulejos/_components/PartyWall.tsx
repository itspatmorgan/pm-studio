import lanternLit from '../hosted-media/pictures/lantern-lit.webp';
import styles from './StreetApp.module.css';

/** Where one house meets the next: the drainpipe between them, and the street lamp that lights them both. */
export function PartyWall() {
  return (
    <>
      <div className={styles.partyWallJoint} aria-hidden="true">
        <div className={styles.drainpipe} />
      </div>
      <div className={styles.lamp} aria-hidden="true">
        <div className={styles.lanternFrame}>
          <div className={styles.lantern} />
        </div>
        <img src={lanternLit} alt="" className={styles.flame} draggable={false} />
        {/* Its light on the wet stones below, when it rains after dark */}
        <span className={styles.lampWet} />
      </div>
    </>
  );
}
