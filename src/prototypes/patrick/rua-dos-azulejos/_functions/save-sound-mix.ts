// Keeps the mix made in the Sound view in _sound/mix.json, which the street plays with. With a name, it's kept as a
// version beside it instead, to compare with or go back to.
import { defineFunction, FunctionError } from '@module/functions';
import { PARAMS, SOUND_IDS, STRIPS, plain, type Mix, type Param, type SoundId, type Strip } from '../_lib/soundMix';

const SCENES = ['day', 'golden', 'dusk', 'night', 'touch'];
const IDS = [...STRIPS, ...SOUND_IDS] as (Strip | SoundId)[];
const line = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');

export default defineFunction({
  secrets: [],
  saves: ['_sound'],
  published: false,
  input(body: unknown): Mix & { version?: { id: string; name: string } } {
    if (!body || typeof body !== 'object') throw new FunctionError('Send the mix.');
    const given = body as Record<string, Record<string, Record<string, unknown>>>;
    const mix = Object.fromEntries(
      SCENES.map(scene => [
        scene,
        Object.fromEntries(
          IDS.flatMap(id => {
            const settings = Object.entries(PARAMS).flatMap(([param, { min, max }]) => {
              const value = given[scene]?.[id]?.[param];
              return typeof value === 'number' && value >= min && value <= max && value !== plain(id, param as Param) ? [[param, Math.round(value * 100) / 100]] : [];
            });
            return settings.length ? [[id, Object.fromEntries(settings)]] : [];
          }),
        ),
      ]),
    ) as Mix;
    const asked = (body as { version?: { id?: unknown; name?: unknown } }).version;
    if (!asked) return mix;
    const version = { id: line(asked.id, 32), name: line(asked.name, 60) };
    if (!/^mix-\d{13}$/.test(version.id) || !version.name) throw new FunctionError('Give the version a name.');
    return { ...mix, version };
  },
  async run({ input: { version, ...mix }, save }) {
    if (version) await save(`_sound/versions/${version.id}.json`, `${JSON.stringify({ ...version, about: {}, mix }, null, 2)}\n`);
    else await save('_sound/mix.json', `${JSON.stringify(mix, null, 2)}\n`);
    return { saved: true };
  },
});
