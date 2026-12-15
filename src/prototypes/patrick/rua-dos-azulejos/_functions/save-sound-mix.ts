// Keeps the levels and tones set in the Sound view in _sound/mix.json, which the street plays with.
import { defineFunction, FunctionError } from '@module/functions';
import type { Mix } from '../_lib/soundMix';

const SCENES = ['day', 'evening', 'night', 'touch'];
const LAYERS = ['street', 'passing', 'guitar', 'echo', 'touch'];

export default defineFunction({
  secrets: [],
  saves: ['_sound'],
  input(body: unknown): Mix {
    if (!body || typeof body !== 'object') throw new FunctionError('Send the mix.');
    const given = body as Record<string, Record<string, { level?: unknown; tone?: unknown }> | undefined>;
    const within = (value: unknown, min: number, max: number, plain: number) =>
      typeof value === 'number' && value >= min && value <= max && value !== plain ? value : undefined;
    return Object.fromEntries(
      SCENES.map(scene => [
        scene,
        Object.fromEntries(
          LAYERS.flatMap(layer => {
            const { level, tone } = given[scene]?.[layer] ?? {};
            const shape = { level: within(level, -18, 18, 0), tone: within(tone, 0, 100, 100) };
            return shape.level === undefined && shape.tone === undefined ? [] : [[layer, shape]];
          }),
        ),
      ]),
    ) as Mix;
  },
  async run({ input, save }) {
    await save('_sound/mix.json', `${JSON.stringify(input, null, 2)}\n`);
    return { saved: true };
  },
});
