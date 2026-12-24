// Keeps the room's sound, as set on Sound Design, in _sound/room.json, which the Listening Room plays with.
import { defineFunction, FunctionError } from '@module/functions';
import { cutsOf, whole, type Cut, type RoomMix } from '../_lib/roomMix';

export default defineFunction({
  secrets: [],
  saves: ['_sound'],
  published: false,
  input(body: unknown): RoomMix & { 'room.cuts': Cut[] } {
    if (!body || typeof body !== 'object') throw new FunctionError('Send the mix.');
    return { ...whole(body), 'room.cuts': cutsOf(body) };
  },
  async run({ input, save }) {
    await save('_sound/room.json', `${JSON.stringify(input, null, 2)}\n`);
    return { saved: true };
  },
});
