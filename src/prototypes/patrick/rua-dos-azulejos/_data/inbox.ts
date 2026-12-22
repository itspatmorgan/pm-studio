// Designs visitors sent to the street (_functions/send-house.ts), waiting for Patrick to build in Maker: ones sent on the
// live site, which are kept online, and ones sent in this studio, in _inbox/.
import { savedOnline } from '@module/functions';
import meta from '../meta.json';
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

export type SentDesign = SentHouse & SharedHouse;

/** Oldest first, each with its design read back. One that can't be read is left out. */
const readBack = (houses: SentHouse[]): SentDesign[] =>
  [...houses]
    .sort((a, b) => a.id.localeCompare(b.id))
    .flatMap(each => {
      const read = decodeHouse(each.house);
      if (!read) return [];
      const choice = each.words ? { ...read.choice, subject: 'own', words: each.words } : read.choice;
      return [{ ...each, choice, name: each.name }];
    });

export const INBOX = readBack(Object.values(sent));

/** The inbox with what the live site has too. */
export async function wholeInbox() {
  const online = (await savedOnline(meta, '_inbox')).map(file => JSON.parse(file.content) as SentHouse);
  return readBack([...Object.values(sent), ...online]);
}
