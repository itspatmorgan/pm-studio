// Houses waiting to be built, and built ones waiting for a yes. Each has already been paid for once it's built, so the
// list lives in this browser's own storage, where a reload can't lose it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { type HouseChoice, houseName } from '../_data/houseChoice';
import { type BuiltHouse, lightHouse, paintTile, photographHouse } from './houseBuilder';
import { EMPTY_LAYOUT, type Layout } from '../_data/layouts';
import type { Level } from './level';

export interface QueuedHouse {
  id: string;
  name: string;
  choice: HouseChoice;
  /** Who it's credited to: whoever sent it, when it came from the inbox. */
  creatorName?: string;
  /** The sent design it came from (_data/inbox.ts), so the inbox knows it's in hand. */
  from?: string;
  status: 'waiting' | 'building' | 'built' | 'failed';
  /** What's being made now, while it's building. */
  step?: 'tile' | 'house' | 'night';
  error?: string;
  house?: BuiltHouse;
}

const KEY = 'queue';

function store<T>(mode: IDBTransactionMode, use: (queue: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open('rua-dos-azulejos', 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore('maker');
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const request = use(opening.result.transaction('maker', mode).objectStore('maker'));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.transaction!.oncomplete = () => opening.result.close();
    };
  });
}

export function useHouseQueue({ enabled, besides }: { enabled: boolean; besides: () => { photoUrl: string; level: Level; layout: Layout } | undefined }) {
  const [houses, setHouses] = useState<QueuedHouse[]>([]);
  const housesRef = useRef(houses);
  const runningRef = useRef(false);
  /** The houses this run is building, or null while nothing is. */
  const [running, setRunning] = useState<string[] | null>(null);

  const change = useCallback((next: (houses: QueuedHouse[]) => QueuedHouse[]) => {
    housesRef.current = next(housesRef.current);
    setHouses(housesRef.current);
    store('readwrite', queue => queue.put(housesRef.current, KEY)).catch(() => {});
  }, []);
  const update = (id: string, part: Partial<QueuedHouse>) =>
    change(all => all.map(house => (house.id === id ? { ...house, ...part } : house)));

  useEffect(() => {
    if (!enabled) return;
    store<QueuedHouse[] | undefined>('readonly', queue => queue.get(KEY)).then(
      saved => {
        if (!saved || housesRef.current.length) return;
        // One built before houses said how they're laid out.
        for (const { house } of saved) if (house) house.layout ??= EMPTY_LAYOUT;
        housesRef.current = saved.map(house =>
          house.status !== 'building'
            ? house
            : house.house
              ? { ...house, status: 'built' }
              : { ...house, status: 'failed', error: 'The page closed while it was being built.' },
        );
        setHouses(housesRef.current);
      },
      () => {},
    );
  }, [enabled]);

  const add = (choice: HouseChoice, sent?: { creatorName: string; from: string }) =>
    change(all => [...all, { id: crypto.randomUUID(), name: houseName(choice), choice, status: 'waiting', ...sent }]);
  const remove = (id: string) => change(all => all.filter(house => house.id !== id));
  /** Puts back one that was removed. */
  const restore = (house: QueuedHouse) => change(all => [...all, house]);
  const retry = (id: string) => update(id, { status: 'waiting', error: undefined });

  /** Builds the waiting houses one after another. Each one costs money. */
  const run = async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    // Only the ones whose cost was on the button: a house added meanwhile waits for another press.
    const ids = housesRef.current.filter(house => house.status === 'waiting').map(house => house.id);
    setRunning(ids);
    for (const id of ids) {
      const next = housesRef.current.find(house => house.id === id);
      if (next?.status !== 'waiting') continue;
      update(id, { status: 'building', step: 'tile' });
      try {
        const tile = await paintTile(next.choice);
        update(id, { step: 'house' });
        const house = await photographHouse(tile, besides());
        // Kept before its night picture is asked for, so nothing that goes wrong there loses it.
        update(id, { house, step: 'night' });
        update(id, { status: 'built', house: await lightHouse(house).catch(() => house) });
      } catch (error) {
        update(id, { status: 'failed', error: error instanceof Error ? error.message : 'The house couldn’t be made.' });
      }
    }
    runningRef.current = false;
    setRunning(null);
  };

  return { houses, running, add, remove, restore, retry, run };
}
