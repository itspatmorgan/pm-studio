// Sends a visitor's design to the street: it waits in _inbox/ until Patrick builds it with Nano Banana from Maker, credited
// to them. Nothing is built or paid for here, so visitors to the published site can call it, and what they send is kept
// online. _data/inbox.ts reads what's waiting.
import { defineFunction, FunctionError } from '@module/functions';
import { decodeHouse, MOST_NAME } from '../_data/houseLink';
import type { SentHouse } from '../_data/inbox';

export default defineFunction({
  secrets: [],
  saves: ['_inbox'],
  published: { perVisitor: 10, perDay: 200, shares: [] },
  input(body: unknown) {
    const fields = (body ?? {}) as Record<string, unknown>;
    const house = typeof fields.house === 'string' ? fields.house.slice(0, 4000) : '';
    const decoded = decodeHouse(house);
    if (!decoded) throw new FunctionError('That design couldn’t be read. Try sending it again.');
    const words = typeof fields.words === 'string' ? fields.words.trim().slice(0, 400) : '';
    const name = typeof fields.name === 'string' ? fields.name.trim().slice(0, MOST_NAME) : decoded.name;
    return { house, words, name };
  },
  async run({ input, save }) {
    const sentAt = Date.now();
    const sent: SentHouse = { id: `sent-${sentAt}-${Math.random().toString(36).slice(2, 6)}`, ...input, sentAt };
    await save(`_inbox/${sent.id}.json`, `${JSON.stringify(sent, null, 2)}\n`);
    return { id: sent.id };
  },
});
