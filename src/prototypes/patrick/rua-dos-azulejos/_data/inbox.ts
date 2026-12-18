// Designs visitors sent to the street (_functions/send-house.ts), waiting in _inbox/ for Patrick to build in Maker.
import { decodeHouse, type SharedHouse } from './houseLink';

/** One sent design, as _inbox/<id>.json keeps it. */
export interface SentHouse {
  /** sent-<when, in milliseconds>-<a little more>, so names sort oldest first. */
  id: string;
  /** The design, as the end of its link (_data/houseLink.ts). */
  house: string;
  /** What they asked for in their own words, which a link doesn't carry. */
  words: string;
  /** Who to credit, if they said. */
  name: string;
  sentAt: number;
}

const sent = import.meta.glob<SentHouse>('../_inbox/*.json', { eager: true, import: 'default' });

/** Oldest first, each with its design read back. One that can't be read is left out. */
export const INBOX: (SentHouse & SharedHouse)[] = Object.values(sent)
  .sort((a, b) => a.id.localeCompare(b.id))
  .flatMap(each => {
    const read = decodeHouse(each.house);
    if (!read) return [];
    const choice = each.words ? { ...read.choice, subject: 'own', words: each.words } : read.choice;
    return [{ ...each, choice, name: each.name }];
  });
