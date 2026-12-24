// The records, in the order they hang. A record is one folder here, with everything that belongs to it, and one line below.
// README.md says how to add one.
import type { Disc } from './record';
import { childsPlay } from './childs-play/record';
import { noir } from './noir/record';
import { ocean } from './ocean/record';

export const RECORDS: Disc[] = [ocean, noir, childsPlay];
