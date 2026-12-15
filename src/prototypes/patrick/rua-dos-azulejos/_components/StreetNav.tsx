// The houses, in the bar. It has the same few stops however long the street gets: the new ones together, then each
// tradition. Walking the street, or the arrow keys, goes through the new ones one by one.
import type { ReactNode } from 'react';
import styles from './StreetApp.module.css';

export interface NavHouse {
  id: string;
  title: string;
  detail: string;
  tileUrl: string;
  isNew: boolean;
}

interface StreetNavProps {
  houses: NavHouse[];
  /** The house in view, or null at the sign, the house being designed or the end. */
  activeId: string | null;
  onHouse: (id: string) => void;
}

export function StreetNav({ houses, activeId, onHouse }: StreetNavProps) {
  const fresh = houses.filter(house => house.isNew);
  const at = fresh.findIndex(house => house.id === activeId);
  // Away from the new houses, their stop shows the newest, which is where it leads.
  const shown = fresh[Math.max(at, 0)];

  return (
    <div className={styles.houses}>
      {shown && (
        <>
          <Stop
            label={fresh.length > 1 ? `New houses (${fresh.length})` : `${shown.title} (New)`}
            name={shown.title}
            detail={fresh.length > 1 ? `${at + 1} of ${fresh.length}` : shown.detail}
            active={at >= 0}
            onClick={() => onHouse(fresh[0]!.id)}
          >
            <span className={`${styles.houseThumbWrap} ${fresh.length > 1 ? styles.houseThumbStack : ''}`}>
              <img src={shown.tileUrl} alt="" className={styles.houseThumb} />
            </span>
          </Stop>
          <span className={styles.housesDivider} aria-hidden="true" />
        </>
      )}
      {houses
        .filter(house => !house.isNew)
        .map(house => (
          <Stop
            key={house.id}
            label={`${house.title} (${house.detail})`}
            name={house.title}
            detail={house.detail}
            active={house.id === activeId}
            onClick={() => onHouse(house.id)}
          >
            <img src={house.tileUrl} alt="" className={styles.houseThumb} />
          </Stop>
        ))}
    </div>
  );
}

interface StopProps {
  label: string;
  name: string;
  detail: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

function Stop({ label, name, detail, active, onClick, children }: StopProps) {
  return (
    <button
      type="button"
      className={`${styles.houseNavBtn} ${active ? styles.houseNavBtnActive : ''}`}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-current={active ? 'true' : undefined}
    >
      {children}
      {active && (
        <span className={styles.houseNavMeta}>
          <span className={styles.houseNavName}>{name}</span>
          <span className={styles.houseNavYear}>{detail}</span>
        </span>
      )}
    </button>
  );
}
