import fs from 'node:fs';
import path from 'node:path';
import type { ModuleBuild } from '#studio/module';
import { FAMILIES } from './families.ts';
import { FEATURED } from './featured.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { STATUSES, type IterationsRecord, type Visual, type VisualProject, type VisualVersion, type VisualsContribution } from './visuals.ts';

const ID = /^[a-z][a-z0-9-]*$/;
const VERSION = /^v(\d{2,})\.tsx$/;
const STUDIO_LINK =
  /^\/(prototypes\/[a-z0-9]+\/artifacts\/[a-z0-9]+|systems\/[a-z0-9]+\/components\/[a-z0-9-]+|visuals|visuals\/[a-z0-9-]+(\/[a-z0-9-]+\/v\d{2,})?)$/;
const WEB_LINK = /^https:\/\/[^\s]+$/;
const BOARD = ['board-wide', 'board-companion', 'board-card'];
// A visual's name fits a navigation row after its family's word.
const NAME_MAX = 24;
const STUDIO_ID = /^[a-z0-9]{16}$/;

// Reads src/visuals/: one folder per project, with meta.json (its title, line, and its visuals in order, each with a title
// and a family), a folder per visual holding its versions (v01.tsx, v02.tsx… each a view that declares its format with
// defineVisual), and _iterations.json (each version's status and note, keyed by the view's permanent id). Anything else in
// a project (a brief, sources, exports/) is its own. Puts the index in the manifest and counts each problem, so a visual
// whose family, format or selection is wrong fails the build instead of drawing wrongly on a board.
export default {
  // A status or note changed in a project's record, by the app or an agent, shows at once.
  records: ['_iterations.json'],
  manifest({ root, out }) {
    let errors = 0;
    const fail = (where: string, message: string) => {
      out.error(`visuals: ${where} ${message}`);
      errors++;
    };
    const base = path.join(root, 'src', 'visuals');
    const projects: VisualProject[] = [];
    const visuals: Visual[] = [];
    // Every visual's permanent identity, so no two share one.
    const identities = new Map<string, string>();
    const folders = fs.existsSync(base)
      ? fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('_'))
      : [];
    for (const { name: project } of folders.sort((a, b) => a.name.localeCompare(b.name))) {
      const dir = path.join(base, project);
      const where = `src/visuals/${project}`;
      if (!ID.test(project)) fail(where, 'needs a name of lowercase words and dashes.');
      let meta: Record<string, unknown>;
      try {
        meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
      } catch {
        continue; // the manifest reports a missing or broken meta.json for every item of a section
      }
      if (typeof meta.line !== 'string') fail(`${where}/meta.json`, 'needs "line": a few words that introduce the project.');
      // The project's visuals were once its "pieces"; the old name is refused rather than read, so it can't linger.
      if ('pieces' in meta) fail(`${where}/meta.json`, 'lists "pieces", the old name: rename it to "visuals".');
      const declared = Array.isArray(meta.visuals) ? (meta.visuals as Record<string, unknown>[]) : null;
      // A new project starts with none ([]): explicit, and valid. Its page says how to add the first.
      if (!declared)
        fail(`${where}/meta.json`, 'needs "visuals": its visuals in order, each { "id", "name", "title", "family" }, or [] for none yet.');

      let record: IterationsRecord = { formatVersion: 1, versions: {} };
      const recordFile = path.join(dir, '_iterations.json');
      if (!fs.existsSync(recordFile)) fail(where, 'needs _iterations.json, the status of each version.');
      else
        try {
          record = JSON.parse(fs.readFileSync(recordFile, 'utf8'));
          if (record.formatVersion !== 1 || typeof record.versions !== 'object' || !record.versions)
            throw new Error('shape');
        } catch {
          fail(`${where}/_iterations.json`, 'should be { "formatVersion": 1, "versions": { "<view id>": { "status": … } } }.');
          record = { formatVersion: 1, versions: {} };
        }

      const projectVisuals: Visual[] = [];
      for (const item of declared ?? []) {
        const slug = String(item?.id ?? '');
        const at = `${where}/${slug}`;
        if (!ID.test(slug)) {
          fail(`${where}/meta.json`, `lists a visual "${slug}": name it with lowercase words and dashes, as its folder is.`);
          continue;
        }
        if (projectVisuals.some(p => p.folder === slug)) fail(`${where}/meta.json`, `lists the visual "${slug}" twice.`);
        // A short name to remember the visual by, required: the navigation and its heading show it.
        const name = typeof item.name === 'string' ? item.name.trim() : '';
        if (!name) fail(`${where}/meta.json`, `gives "${slug}" no name: add "name", a few words to remember it by, like "Missed threats".`);
        else if (name.length > NAME_MAX)
          fail(`${where}/meta.json`, `gives "${slug}" the name "${name}": keep it to ${NAME_MAX} characters, and put the rest in "title".`);
        const family = FAMILIES.find(f => f.id === item.family);
        if (!family) fail(`${where}/meta.json`, `gives "${slug}" no known family: use one of ${FAMILIES.map(f => f.id).join(', ')}.`);
        const versions: VisualVersion[] = [];
        const folder = path.join(dir, slug);
        const files = fs.existsSync(folder) ? fs.readdirSync(folder).filter(f => f.endsWith('.tsx')) : [];
        for (const file of files.sort()) {
          const at = `${where}/${slug}/${file}`;
          if (!VERSION.test(file)) fail(at, 'should be named by its version number, like v01.tsx.');
          const source = fs.readFileSync(path.join(folder, file), 'utf8');
          const studioId = /@studio-id ([a-z0-9]+)/.exec(source.slice(0, 200))?.[1];
          if (!studioId) continue; // waiting for its identity, which the dev server or `pnpm studio identify` writes
          const format = /defineVisual\(\{[^}]*format: '([a-z-]+)'/.exec(source)?.[1] as FormatId | undefined;
          if (!format || !(format in FORMATS)) {
            fail(at, 'needs `export const visual = defineVisual({ format: … })` with a format from lib/formats.ts.');
            continue;
          }
          if (family && !family.formats.includes(format))
            fail(at, `is drawn at ${format}, which the ${family.id} family doesn't use (${family.formats.join(', ')}).`);
          // A moving visual's still moment (defineVisual({ still: <seconds> })), so a preview holds on it rather than mid-motion.
          const call = source.slice(source.indexOf('defineVisual('), source.indexOf(');', source.indexOf('defineVisual(')));
          const still = /\bstill: (\d+(?:\.\d+)?)\b/.exec(call)?.[1];
          const entry = record.versions[studioId];
          if (entry && !STATUSES.includes(entry.status))
            fail(`${where}/_iterations.json`, `gives ${studioId} the status "${entry.status}": use ${STATUSES.join(', ')}.`);
          versions.push({
            studioId,
            path: `${slug}/${file}`,
            format,
            ...(still && { still: Number(still) }),
            status: entry?.status ?? 'exploring',
            ...(entry?.note && { note: entry.note }),
          });
        }
        const selected = versions.filter(v => v.status === 'selected');
        if (selected.length > 1) fail(at, 'has more than one selected version; select one.');
        if (!versions.length) fail(at, `has no versions: add ${slug}/v01.tsx.`);
        // A visual's permanent identity, its address: declared on its entry, as an item's is in its meta.json.
        const studioId = typeof item.studioId === 'string' ? item.studioId : '';
        if (!STUDIO_ID.test(studioId))
          fail(`${where}/meta.json`, `gives "${slug}" no permanent identity: add "studioId", sixteen letters and digits (New visual writes it).`);
        else if (identities.has(studioId)) fail(`${where}/meta.json`, `gives "${slug}" the identity ${studioId}, which ${identities.get(studioId)} already has.`);
        else identities.set(studioId, `${project}/${slug}`);
        projectVisuals.push({
          studioId,
          id: `${project}/${slug}`,
          project,
          projectStudioId: String(meta.studioId ?? ''),
          folder: slug,
          name: name || slug,
          title: String(item.title ?? slug),
          family: String(item.family ?? ''),
          versions,
          selected: selected[0] ?? null,
        });
      }
      for (const key of Object.keys(record.versions))
        if (!projectVisuals.some(p => p.versions.some(v => v.studioId === key)))
          fail(`${where}/_iterations.json`, `has a record for ${key}, which no visual's version is.`);
      if (typeof meta.studioId !== 'string') fail(`${where}/meta.json`, 'has no permanent identity yet: the dev server or pnpm studio identify assigns it.');
      projects.push({
        studioId: String(meta.studioId ?? ''),
        id: project,
        title: String(meta.title ?? project),
        line: String(meta.line ?? ''),
        visuals: projectVisuals.map(p => p.id),
      });
      visuals.push(...projectVisuals);
    }
    // The board: each featured entry names a visual whose selected version is drawn at a board format.
    const seen = new Set<string>();
    for (const feature of FEATURED) {
      const where = `featured.ts: "${feature.visual}"`;
      if (seen.has(feature.visual)) fail(where, 'is listed twice.');
      seen.add(feature.visual);
      const visual = visuals.find(v => v.id === feature.visual);
      if (!visual) fail(where, 'is not a visual in src/visuals/ (<project>/<visual>).');
      else if (!visual.selected) fail(where, 'has no selected version to show.');
      else if (!BOARD.includes(visual.selected.format))
        fail(where, `is drawn at ${visual.selected.format}; a featured visual needs a board format (${BOARD.join(', ')}).`);
      if (!feature.summary.trim()) fail(where, 'needs a summary for its peek.');
      if (!feature.links.length) fail(where, 'needs at least one link to where the work goes deeper.');
      for (const link of feature.links)
        if (!STUDIO_LINK.test(link.href) && !WEB_LINK.test(link.href))
          fail(where, `links to "${link.href}": use a permanent Studio address or an https URL.`);
      for (const file of feature.clip ? [feature.clip.video, feature.clip.poster] : [])
        if (!fs.existsSync(path.join(root, 'public', file))) fail(where, `is missing public${file}.`);
    }
    return {
      data: { projects, visuals, families: FAMILIES, featured: FEATURED } satisfies VisualsContribution,
      errors,
    };
  },
} satisfies ModuleBuild<VisualsContribution>;
