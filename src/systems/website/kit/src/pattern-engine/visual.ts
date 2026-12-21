// Article art: which pattern, seed and settings an article's picture is drawn with, and the pattern families
// each writing theme draws from. The site's article pages, its share images and Pattern Engine in Studio all read it.
import { DEFAULT_SETTINGS, type Settings, type SettingKey } from './core';
import { patternById } from './index';

/** An article's art, as its frontmatter `visual` holds it. Settings list only what differs from the designed value. */
export interface PatternVisual {
  version: 2;
  pattern: string;
  seed: number;
  settings?: Partial<Settings>;
}

/**
 * The patterns each writing theme draws from. Articles in one theme share a family, so they read as related;
 * the slug picks the member and the seed, so no two look alike.
 */
export const themeFamilies: Record<string, string[]> = {
  AI: ['attractor', 'attractor-3d', 'sphere', 'planet'],
  Design: ['contours', 'truchet', 'subdivision'],
  'Systems Thinking': ['cells', 'iso-cells', 'reaction-diffusion'],
  'Creative Practice': ['streamlines', 'harmonograph', 'cracks'],
  Career: ['ridgelines', 'ripples', 'field'],
};

/** For an article with no theme, or one not listed above. */
export const defaultFamily = themeFamilies['Creative Practice'];

/** A stable number from 1 to 999 for a string (FNV-1a). */
export function hashSeed(text: string): number {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 999) + 1;
}

/** The art an article gets by default: a member of its theme's family and a seed, both from its slug. */
export function articleVisual(slug: string, theme?: string): PatternVisual {
  const family = (theme && themeFamilies[theme]) || defaultFamily;
  return { version: 2, pattern: family[hashSeed(`${slug}:pattern`) % family.length], seed: hashSeed(slug) };
}

/** Only the settings that differ from their designed value, rounded, so frontmatter and links stay short. */
export function changedSettings(settings?: Partial<Settings>): Partial<Settings> {
  const out: Partial<Settings> = {};
  for (const [key, value] of Object.entries(settings ?? {}) as [SettingKey, number][]) {
    if (typeof value === 'number' && Math.abs(value - DEFAULT_SETTINGS[key]) > 1e-6) out[key] = Math.round(value * 100) / 100;
  }
  return out;
}

/** "Contours · seed 44", with any changed settings after. */
export function visualCaption(visual: PatternVisual): string {
  const label = patternById(visual.pattern)?.label ?? visual.pattern;
  const extra = Object.entries(changedSettings(visual.settings)).map(([k, v]) => `${k} ${v}`);
  return [label, `seed ${visual.seed}`, ...extra].join(' · ');
}

/** The address search that opens this art in Pattern Engine: pattern, seed and any changed settings. */
export function visualSearch(visual: PatternVisual, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams({ pattern: visual.pattern, seed: String(visual.seed) });
  for (const [k, v] of Object.entries(changedSettings(visual.settings))) params.set(k, String(v));
  for (const [k, v] of Object.entries(extra)) params.set(k, v);
  return params.toString();
}

/** The art's frontmatter, as YAML lines under `visual:`. */
export function visualYaml(visual: PatternVisual): string {
  const settings = changedSettings(visual.settings);
  const lines = ['visual:', '  version: 2', `  pattern: ${visual.pattern}`, `  seed: ${visual.seed}`];
  if (Object.keys(settings).length) {
    lines.push('  settings:');
    for (const [k, v] of Object.entries(settings)) lines.push(`    ${k}: ${v}`);
  }
  return lines.join('\n');
}
