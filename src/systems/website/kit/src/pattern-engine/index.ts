// The pattern engine: generative patterns drawn with WebGL2, each with a still and a motion,
// a pointer response and an ASCII rendering. See README.md for how it is built.
import type { Pattern } from './core';
import { attractor, attractor3d, harmonograph } from './patterns/attractors';
import { cells, isoCells } from './patterns/cells';
import { contours, field, planet, ripples } from './patterns/fields';
import { reactionDiffusion } from './patterns/reaction';
import { ridgelines } from './patterns/ridgelines';
import { cracks, sphere, streamlines } from './patterns/strokes';
import { subdivision, truchet } from './patterns/tiles';

export { ART_HEIGHT, DEFAULT_SETTINGS, SHARED_SETTINGS, palettes, resolveSettings, settingsFor, type Pattern, type Theme, type Palette, type Settings, type SettingKey, type SettingSpec } from './core';
export { createPatternRenderer, type PatternRenderer, type RendererOptions, type RenderMode, type RenderStats } from './renderer';

export const patterns: Pattern[] = [
  contours, ripples, field, planet,
  reactionDiffusion, cells, cracks,
  attractor, attractor3d, harmonograph, sphere,
  streamlines, ridgelines,
  truchet, subdivision, isoCells,
];

export const patternById = (id: string) => patterns.find((p) => p.id === id);
