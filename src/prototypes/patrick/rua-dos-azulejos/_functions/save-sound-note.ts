// Keeps a note from the Sound view in _sound/notes/, one file each, so a note can be answered while others are written.
import { defineFunction, FunctionError } from '@module/functions';
import { TAGS, type SoundNote } from '../_data/soundNotes';

const LAYERS = ['mix', 'street', 'passing', 'guitar', 'touch'];
const STATUSES = ['open', 'done', 'removed'];
const text = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');
const time = (value: unknown) => (typeof value === 'number' && value >= 0 && value < 3600 ? Math.round(value * 1000) / 1000 : null);

export default defineFunction({
  secrets: [],
  saves: ['_sound/notes'],
  published: false,
  input(body: unknown): SoundNote {
    const fields = (body ?? {}) as Record<string, unknown>;
    const id = text(fields.id, 32);
    if (!/^note-\d{13}$/.test(id)) throw new FunctionError('That note has no valid ID.');
    const [from, to] = [time(fields.from), time(fields.to)];
    if (from === null || to === null || to < from) throw new FunctionError('That note has no place in the take.');
    if (!LAYERS.includes(fields.layer as string) || !STATUSES.includes(fields.status as string)) throw new FunctionError('That note can’t be saved.');
    return {
      id,
      take: text(fields.take, 20),
      layer: fields.layer as SoundNote['layer'],
      from,
      to,
      tags: TAGS.filter(tag => Array.isArray(fields.tags) && fields.tags.includes(tag)),
      text: text(fields.text, 2000),
      status: fields.status as SoundNote['status'],
      reply: text(fields.reply, 2000),
      sounds: (Array.isArray(fields.sounds) ? fields.sounds : []).slice(0, 8).map(each => ({ sound: text(each?.sound, 80), at: time(each?.at) ?? 0 })),
    };
  },
  async run({ input, save }) {
    await save(`_sound/notes/${input.id}.json`, `${JSON.stringify(input, null, 2)}\n`);
    return { id: input.id };
  },
});
