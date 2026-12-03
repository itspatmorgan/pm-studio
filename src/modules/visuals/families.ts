// The kinds of visual a studio makes. A family sets which formats a visual may take and what it is for; every version of a
// visual names exactly one in its defineVisual ("family"). Families are the studio's own, not the module's: they live in
// src/visuals/families.json, which the section owns (module.ts section.owns), so the studio's Admins change them. Add a
// family when real work needs one, with the formats it uses (lib/formats.ts).
import { FORMATS, type FormatId } from './lib/formats.ts';

// `short` is the family's word in a project's navigation, before each visual's name ("Scene · Missed threats").
export type Family = { id: string; label: string; short: string; formats: readonly FormatId[]; description: string };

export const FAMILIES_FILE = 'families.json';
const ID = /^[a-z][a-z0-9-]*$/;

// The families src/visuals/families.json declares, and a sentence for each problem in it. A missing file declares none.
export function readFamilies(text: string | undefined): { families: Family[]; problems: string[] } {
  if (text === undefined) return { families: [], problems: [] };
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { families: [], problems: ['isn’t JSON.'] };
  }
  const list = (file as { families?: unknown } | null)?.families;
  if ((file as { formatVersion?: unknown } | null)?.formatVersion !== 1 || !Array.isArray(list))
    return { families: [], problems: ['should be { "formatVersion": 1, "families": [ … ] }.'] };
  const families: Family[] = [];
  const problems: string[] = [];
  for (const [i, value] of list.entries()) {
    const f = (value ?? {}) as Record<string, unknown>;
    const filled = (key: string) => typeof f[key] === 'string' && (f[key] as string).trim() !== '';
    if (typeof f.id !== 'string' || !ID.test(f.id)) problems.push(`family ${i + 1} needs an id of lowercase words and dashes.`);
    else if (families.some(other => other.id === f.id)) problems.push(`family ${i + 1} repeats the id "${f.id}".`);
    else if (!filled('label') || !filled('short') || !filled('description'))
      problems.push(`${f.id} needs a label, a short word for the navigation, and a description.`);
    else if (!Array.isArray(f.formats) || !f.formats.length || f.formats.some(id => !(id in FORMATS)))
      problems.push(`${f.id} needs formats from lib/formats.ts (${Object.keys(FORMATS).join(', ')}).`);
    else
      families.push({
        id: f.id,
        label: f.label as string,
        short: f.short as string,
        formats: f.formats as FormatId[],
        description: f.description as string,
      });
  }
  return { families, problems };
}
