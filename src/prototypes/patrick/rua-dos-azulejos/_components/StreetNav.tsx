// The houses, in the bar. It has the same few stops however long the street gets: today's house, the new ones
// together, then each tradition. Walking the street, or the arrow keys, goes through the new ones one by one.
import { type ReactNode, useEffect, useRef } from 'react';
import type { HouseChoice } from '../_data/houseChoice';
import { tilesOf } from '../_lib/tiledHouse';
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
  /** The house in view, or null at the sign or the house beside it. */
  activeId: string | null;
  wall: { label: string; choice: HouseChoice; active: boolean };
  onHouse: (id: string) => void;
  onWall: () => void;
}

export function StreetNav({ houses, activeId, wall, onHouse, onWall }: StreetNavProps) {
  const fresh = houses.filter(house => house.isNew);
  const at = fresh.findIndex(house => house.id === activeId);
  // Away from the new houses, their stop shows the newest, which is where it leads.
  const shown = fresh[Math.max(at, 0)];

  return (
    <div className={styles.houses}>
      <Stop label={wall.label} name={wall.label} active={wall.active} onClick={onWall}>
        <DesignThumb choice={wall.choice} />
      </Stop>
      {shown && (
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
      )}
      <span className={styles.housesDivider} aria-hidden="true" />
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
  detail?: string;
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
          {detail && <span className={styles.houseNavYear}>{detail}</span>}
        </span>
      )}
    </button>
  );
}

/** A design's tile, which has no picture of its own. */
function DesignThumb({ choice }: { choice: HouseChoice }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let current = true;
    tilesOf(choice).then(
      ([tile]) => {
        if (current && tile) canvasRef.current?.getContext('2d')?.drawImage(tile, 0, 0, 90, 90);
      },
      () => {},
    );
    return () => {
      current = false;
    };
  }, [choice]);
  return <canvas ref={canvasRef} width={90} height={90} className={styles.houseThumb} aria-hidden />;
}
