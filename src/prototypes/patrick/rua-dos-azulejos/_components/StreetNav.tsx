// The houses, in the bar. However long the street gets, it has at most three stops: the visitor's own houses, the new
// ones built from visitors' designs, and the historic tiles the street began with. Each is a stack, showing the house in view when you're
// among them. A stack of one goes straight to its house; a bigger one opens a tray of its houses above the bar.
// Walking the street, or the arrow keys, still goes house by house.
import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { IconButton } from '@/systems/material/components/icon-button';
import { Tooltip } from '@/systems/material/components/tooltip';
import styles from './StreetApp.module.css';

export type NavGroup = 'yours' | 'new' | 'street';

export interface NavHouse {
  id: string;
  title: string;
  detail: string;
  tileUrl: string;
  group: NavGroup;
}

const NAMES: Record<NavGroup, string> = { yours: 'Your houses', new: 'New houses', street: 'Historic tiles' };
/** The most houses a row of the tray holds, in a wide window and on a phone. */
const ROW = { wide: 8, narrow: 4 };
/** As many to a row as keeps the rows even: seven is one row, nine is five and four. */
const across = (count: number, most: number) => Math.ceil(count / Math.ceil(count / most));

interface StreetNavProps {
  /** In the street's order, nearest first. */
  houses: NavHouse[];
  /** The house in view, or null at the sign, the house being designed or the end. */
  activeId: string | null;
  onHouse: (id: string) => void;
}

export function StreetNav({ houses, activeId, onHouse }: StreetNavProps) {
  // The stops, in the order they stand on the street.
  const groups: { id: NavGroup; houses: NavHouse[] }[] = [];
  for (const house of houses) {
    const group = groups.find(each => each.id === house.group);
    if (group) group.houses.push(house);
    else groups.push({ id: house.group, houses: [house] });
  }

  const [open, setOpen] = useState<NavGroup | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const stopRefs = useRef(new Map<NavGroup, HTMLButtonElement>());
  const tray = groups.find(group => group.id === open);

  const close = (returnFocus: boolean) => {
    if (returnFocus && open) stopRefs.current.get(open)?.focus();
    setOpen(null);
  };

  // Opening moves into the tray, onto the house in view if it's there.
  useEffect(() => {
    if (!open) return;
    const items = [...(trayRef.current?.querySelectorAll<HTMLButtonElement>('[data-house]') ?? [])];
    (items.find(item => item.getAttribute('aria-current')) ?? items[0])?.focus({ preventScroll: true });
  }, [open]);

  // A tap anywhere else only puts it away: that tap presses nothing underneath, so it's safe to tap anywhere.
  useEffect(() => {
    if (!open) return undefined;
    const away = (event: PointerEvent) => {
      const target = event.target as Node;
      if (trayRef.current?.contains(target) || stopRefs.current.get(open)?.contains(target)) return;
      event.preventDefault();
      event.stopPropagation();
      const swallow = (click: Event) => {
        click.preventDefault();
        click.stopPropagation();
      };
      document.addEventListener('click', swallow, { capture: true, once: true });
      // A tap that never becomes a click (a scroll, a drag) mustn't swallow the next one.
      window.setTimeout(() => document.removeEventListener('click', swallow, { capture: true }), 600);
      setOpen(null);
    };
    document.addEventListener('pointerdown', away, { capture: true });
    return () => document.removeEventListener('pointerdown', away, { capture: true });
  }, [open]);

  // The tray's own keys stay in it, so the arrows don't walk the street underneath.
  const onTrayKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(trayRef.current?.querySelectorAll<HTMLButtonElement>('[data-house]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const row = across(items.length, window.matchMedia('(max-width: 599px)').matches ? ROW.narrow : ROW.wide);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row, Home: -Infinity, End: Infinity }[event.key];
    if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();
      close(true);
    } else if (step !== undefined) {
      event.stopPropagation();
      event.preventDefault();
      const next = Math.max(0, Math.min(items.length - 1, (at < 0 ? 0 : at) + step));
      items[next]?.focus();
    }
  };

  return (
    <>
      <div className={styles.houses}>
        {groups.map(group => {
          const at = group.houses.findIndex(house => house.id === activeId);
          // Away from the group, its stop shows the nearest of them, which is where it leads.
          const shown = group.houses[Math.max(at, 0)]!;
          const many = group.houses.length > 1;
          const name = NAMES[group.id];
          return (
            <Stop
              key={group.id}
              ref={button => {
                if (button) stopRefs.current.set(group.id, button);
                else stopRefs.current.delete(group.id);
              }}
              label={many ? `${name}, ${group.houses.length} houses` : `${shown.title} (${shown.detail})`}
              tip={many ? name : shown.title}
              name={shown.title}
              detail={shown.detail}
              active={at >= 0}
              expanded={many ? open === group.id : undefined}
              onClick={() => {
                if (!many) {
                  setOpen(null);
                  onHouse(shown.id);
                } else setOpen(open === group.id ? null : group.id);
              }}
            >
              {many ? (
                // The next two houses' own tiles behind the one in front, so it reads as a stack, and fans out on hover.
                <span className={styles.houseStack} style={{ '--behind': Math.min(group.houses.length - 1, 2) } as CSSProperties}>
                  {group.houses
                    .filter(house => house !== shown)
                    .slice(0, 2)
                    .reverse()
                    .map((house, k, behind) => (
                      <img key={house.id} src={house.tileUrl} alt="" className={styles.houseStackBack} style={{ '--i': behind.length - k } as CSSProperties} />
                    ))}
                  <img src={shown.tileUrl} alt="" className={`${styles.houseThumb} ${styles.houseStackFront}`} />
                  <span className={`${styles.houseStackCount} text-label-small`} aria-hidden="true">
                    {group.houses.length}
                  </span>
                </span>
              ) : (
                <img src={shown.tileUrl} alt="" className={styles.houseThumb} />
              )}
            </Stop>
          );
        })}
      </div>
      {tray && (
        <div
          ref={trayRef}
          role="dialog"
          aria-label={NAMES[tray.id]}
          className={styles.houseTray}
          style={{ '--tray-wide': across(tray.houses.length, ROW.wide), '--tray-narrow': across(tray.houses.length, ROW.narrow) } as CSSProperties}
          onKeyDown={onTrayKey}
        >
          <div className={`${styles.houseTrayHead} text-title-small`}>
            <p>
              {NAMES[tray.id]} <span className={`${styles.houseTrayCount} text-body-medium`}>{tray.houses.length}</span>
            </p>
            <IconButton icon="close" label="Close" className={styles.houseTrayClose} onClick={() => close(true)} />
          </div>
          <div className={styles.houseTrayGrid}>
            {tray.houses.map((house, k) => (
              <button
                key={house.id}
                type="button"
                style={{ '--k': Math.min(k, 12) } as CSSProperties}
                data-house
                className={`${styles.houseTrayItem} state-layer ${house.id === activeId ? styles.houseTrayItemActive : ''}`}
                aria-current={house.id === activeId ? 'true' : undefined}
                onClick={() => {
                  setOpen(null);
                  onHouse(house.id);
                }}
              >
                <img src={house.tileUrl} alt="" className={styles.houseTrayTile} />
                <span className={`${styles.houseTrayName} text-label-medium`}>{house.title}</span>
                {/* A maker's name takes a second line if it needs one; a date stays whole. */}
                <span className={`text-label-small font-regular text-on-surface-variant ${house.group === 'new' ? 'text-balance' : 'whitespace-nowrap'}`}>
                  {house.detail}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

interface StopProps {
  ref: (button: HTMLButtonElement | null) => void;
  label: string;
  /** Its tooltip, shorter than the label: the count is on the stack already. */
  tip: string;
  name: string;
  detail: string;
  active: boolean;
  /** Whether its tray is open; undefined for a stop with no tray. */
  expanded: boolean | undefined;
  onClick: () => void;
  children: ReactNode;
}

function Stop({ ref, label, tip, name, detail, active, expanded, onClick, children }: StopProps) {
  const button = (
    <button
      ref={ref}
      type="button"
      className={`${styles.houseNavBtn} state-layer text-label-large ${active ? styles.houseNavBtnActive : ''} ${expanded ? styles.houseNavBtnOpen : ''}`}
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'true' : undefined}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? undefined : 'dialog'}
    >
      {children}
      {active && (
        <span className={styles.houseNavMeta}>
          <span className={styles.houseNavName}>{name}</span>
          <span className="text-body-small">{detail}</span>
        </span>
      )}
    </button>
  );
  // Not while its tray is open, which names it above. The house you're at shows its name already.
  return (
    <Tooltip label={tip} disabled={expanded || active}>
      {button}
    </Tooltip>
  );
}
