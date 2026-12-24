import fs from 'node:fs';
import path from 'node:path';
import type { ArtifactDescription, FolderArtifact, ModuleBuild, ModuleCoverRequest } from '#studio/module';
import { CLIP_FILE, FEATURED_FILE, clipAddress, FEATURED_FILE_ADDRESS, featuredDefaults, featuredFileDefaults, featuredId, isFeaturedLink, type FeaturedEntry, type FeaturedFile, type FeaturedItem } from './featured.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { byOrder, nameFrom, parseOrder } from '#studio/files';
import { loadVisualTypes, type VisualType } from './visualTypes.ts';
import { readDeclaration } from './declaration.ts';
import { EXPORTS_FILE, FILM_ADDRESS, SAVED_DIR, savedProblems, type SavedFile } from './saved.ts';
import { drawingHash } from './node/drawing.ts';
import { filmPrint } from './node/films.ts';
import { leadOf } from './exportPlan.ts';
import { isPrototype, projectDir } from './places.ts';
import { projectIds, projectPath } from './node/projects.ts';
import { fileOfVersion, sizeAndType, standingOf } from './words.ts';
import { STATUSES, type Status, type Visual, type VisualProject, type VisualVersion, type VisualsContribution } from './visuals.ts';

// The module's drawing kit (Frame, formats, the parts visuals are made of).

// The file a permanent prototype address names, with its prototype's title, or null when there's none or it's archived,
// so the board never leads to something the published site leaves out.
function prototypeFile(root: string, address: string): { title: string } | null {
  const [, prototypeId, fileId] = FEATURED_FILE_ADDRESS.exec(address) ?? [];
  const base = path.join(root, 'src', 'prototypes');
  if (!fileId || !fs.existsSync(base)) return null;
  const folders = (dir: string) => fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => path.join(dir, e.name));
  const has = (dir: string): boolean =>
    fs.readdirSync(dir, { withFileTypes: true }).some(entry => {
      if (/^[._]|^(assets|hosted-media)$/.test(entry.name)) return false;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return has(full);
      return /\.(tsx|jsx|screen)$/.test(entry.name) && new RegExp(`studio-id ${fileId}\\b|"studioId":\\s*"${fileId}"`).test(fs.readFileSync(full, 'utf8'));
    });
  for (const dir of folders(base).flatMap(folders)) {
    let meta: { studioId?: string; title?: string; status?: string };
    try {
      meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    } catch {
      continue; // the manifest reports it
    }
    if (meta.studioId === prototypeId) return meta.status !== 'archived' && has(dir) ? { title: meta.title ?? path.basename(dir) } : null;
  }
  return null;
}

const ID = /^[a-z][a-z0-9-]*$/;
const VERSION = /^v(\d{2,})\.tsx$/;
const HOSTED = 'hosted-media';

// Whether a folder's vNN.tsx files are a visual's versions rather than a prototype's own numbered views: one of them
// declares itself (defineVisual).
const declaresVisual = (dir: string, files: string[]) =>
  files.some(file => /\bdefineVisual\s*\(/.test(fs.readFileSync(path.join(dir, file), 'utf8')));

// Reads every prototype and src/visuals/ (places.ts), one folder per project, with meta.json (its title and order), and its
// visuals as folders: a folder holding versions (v01.tsx, v02.tsx… each a view whose defineVisual declares its format,
// visual type, and status) is a visual, named by its folder; a folder holding none groups visuals. Anything else in a
// project (a brief, sources, its saved exports in hosted-media/ with their record, exports.json) is its own. Puts the index
// in the manifest and counts each problem, so a visual whose visual type, format or pick is wrong fails the build instead
// of drawing wrongly on a board.
export default {
  manifest({ root, out, deploy }) {
    let errors = 0;
    const fail = (where: string, message: string) => {
      out.error(`visuals: ${where} ${message}`);
      errors++;
    };
    const base = path.join(root, 'src', 'visuals');
    const pathOf = (visual: Visual, file: string) => path.join(projectPath(root, visual.project), file);
    const { types: TYPES, problems: typeProblems } = loadVisualTypes();
    for (const problem of typeProblems) fail('type', problem);
    const projects: VisualProject[] = [];
    const visuals: Visual[] = [];
    const shelved = new Set<string>();
    for (const project of projectIds(root)) {
      const dir = projectPath(root, project);
      const where = projectDir(project);
      const inPrototype = isPrototype(project);
      if (!inPrototype && !ID.test(project)) fail(where, 'needs a name of lowercase words and dashes.');
      let meta: Record<string, unknown>;
      try {
        meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
      } catch {
        continue; // the manifest reports a missing or broken meta.json for every item of a section
      }
      // An archived project stays in a running studio, under Archived, and is left out of the published site.
      if (meta.status === 'archived') {
        shelved.add(project);
        if (deploy) continue;
      }
      if (!inPrototype && typeof meta.line !== 'string') fail(`${where}/meta.json`, 'needs "line": a few words that introduce the project.');
      const order = parseOrder(meta.order) ?? [];
      const projectVisuals: Visual[] = [];
      // Each version's drawing fingerprint, by permanent ID, to tell which saved exports were drawn from an older one.
      const drawings = new Map<string, string>();

      // One visual: a folder's versions, each declaring its facts in its own file.
      const readVisual = (folder: string, files: string[]) => {
        const at = `${where}/${folder}`;
        const versions: VisualVersion[] = [];
        // Its visual type, or none: undefined until its first version says.
        let visualType: VisualType | null | undefined;
        for (const file of files.sort()) {
          const where = `${at}/${file}`;
          const source = fs.readFileSync(path.join(dir, folder, file), 'utf8');
          const studioId = /@studio-id ([a-z0-9]+)/.exec(source.slice(0, 200))?.[1];
          if (!studioId) continue; // waiting for its identity, which the dev server or `pnpm studio identify` writes
          drawings.set(studioId, drawingHash(source));
          const declared = readDeclaration(source);
          const format = declared?.format as FormatId | undefined;
          if (!format || !(format in FORMATS)) {
            fail(where, 'needs `export const visual = defineVisual({ format: … })` with a format from lib/formats.ts.');
            continue;
          }
          const own = declared?.type === undefined ? null : TYPES.find(f => f.id === declared.type);
          if (own === undefined)
            fail(where, `declares the visual type "${declared?.type}", which this studio doesn't have: use one it does (${TYPES.map(f => f.id).join(', ') || 'none yet'}), or leave it out.`);
          else if (visualType !== undefined && own !== visualType)
            fail(where, `declares ${own ? `the visual type ${own.id}` : 'no visual type'}, but ${folder}'s other versions declare ${visualType?.id ?? 'none'}.`);
          else visualType = own;
          // Its other formats: each one its visual type uses, none twice and none its own `format`.
          const alsoAt = (declared?.alsoAt ?? []) as FormatId[];
          for (const [i, other] of alsoAt.entries()) {
            if (!(other in FORMATS)) fail(where, `is also drawn at "${other}", which isn't a format in lib/formats.ts.`);
            else if (other === format || alsoAt.indexOf(other) !== i) fail(where, `names ${other} twice among its formats.`);
          }
          const formats = [format, ...alsoAt.filter((f, i) => f in FORMATS && f !== format && alsoAt.indexOf(f) === i)];
          if (own)
            for (const each of formats)
              if (!own.formats.includes(each))
                fail(where, `is drawn at ${each}, which the ${own.id} type doesn't use (${own.formats.join(', ')}).`);
          const status = declared?.status ?? 'exploring';
          if (!STATUSES.includes(status as Status) || status === 'exploring' && declared?.status)
            fail(where, `declares the status "${status}": use 'selected' or 'rejected', or leave it out while it's in the running.`);
          // A film's version says where each of its formats plays from.
          const film = declared?.film;
          if (film)
            for (const each of new Set([...formats, ...Object.keys(film)]))
              if (!formats.includes(each as FormatId)) fail(where, `gives a film for ${each}, a format it isn't drawn at.`);
              else if (!FILM_ADDRESS.test(film[each] ?? '')) fail(where, `needs "film" to give ${each} an address like /films/<film>/wide.mp4.`);
          versions.push({
            studioId,
            path: `${folder}/${file}`,
            format,
            formats,
            ...(declared?.still !== undefined && { still: declared.still }),
            ...(film && { film }),
            status: STATUSES.includes(status as Status) ? (status as Status) : 'exploring',
            ...(declared?.direction && { direction: declared.direction }),
            ...(declared?.live && { live: declared.live }),
          });
          if (declared?.live !== undefined && !declared.live.trim())
            fail(where, "declares live without where: name where it's in use, such as 'itspatmorgan.com/work'.");
        }
        const selected = versions.filter(v => v.status === 'selected');
        if (selected.length > 1) fail(at, 'has more than one selected version; select one.');
        const live = versions.filter(v => v.live);
        if (live.length > 1)
          fail(at, `has more than one live version (${live.map(v => v.path.split('/').at(-1)).join(', ')}); only the one in use keeps live.`);
        if (!versions.length) return;
        projectVisuals.push({
          id: `${project}/${folder}`,
          project,
          projectStudioId: String(meta.studioId ?? ''),
          folder,
          type: visualType?.id ?? null,
          versions,
          selected: selected[0] ?? null,
          live: live[0] ?? null,
        });
      };

      // The project's folders in its order: a folder with versions is a visual, and one without groups the visuals in it.
      const walk = (folder: string) => {
        const entries = fs.readdirSync(path.join(dir, folder), { withFileTypes: true }).filter(e => !e.name.startsWith('.'));
        const files = entries.filter(e => e.isFile() && VERSION.test(e.name)).map(e => e.name);
        if (folder && files.length && (!inPrototype || declaresVisual(path.join(dir, folder), files))) {
          // The navigation shows a visual's folder as one row, so anything else in it would be hidden there.
          const strays = entries.filter(e => e.isDirectory() || (e.isFile() && !VERSION.test(e.name)));
          for (const stray of strays)
            fail(`${where}/${folder}/${stray.name}`, 'is inside a visual: a visual\'s folder holds only its versions (v01.tsx, v02.tsx…). Move it beside the visual.');
          return readVisual(folder, files);
        }
        const dirs = entries
          // Hosted media (its saved exports, node/export.ts) is files the project keeps, and a folder starting with _ holds
          // what its views share: neither holds visuals.
          .filter(e => e.isDirectory() && e.name !== HOSTED && !e.name.startsWith('_'))
          .map(e => ({ path: folder ? `${folder}/${e.name}` : e.name, name: e.name, dir: true }));
        for (const entry of byOrder(dirs, order)) walk(entry.path);
      };
      walk('');
      if (typeof meta.studioId !== 'string') fail(`${where}/meta.json`, 'has no permanent identity yet: the dev server or pnpm studio identify assigns it.');
      // Its saved exports (saved.ts): each with the visual it's of and whether its version has changed since.
      let record: SavedFile = { formatVersion: 1, exports: [] };
      const recordFile = path.join(dir, EXPORTS_FILE);
      if (fs.existsSync(recordFile)) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(fs.readFileSync(recordFile, 'utf8'));
        } catch {
          parsed = null;
        }
        const problems = savedProblems(parsed);
        for (const problem of problems) fail(`${where}/${EXPORTS_FILE}`, problem);
        if (!problems.length) record = parsed as SavedFile;
      }
      const saved = record.exports
        .map(entry => {
          const visual = projectVisuals.find(v => v.versions.some(version => version.studioId === entry.version));
          // A film has changed once this computer has made a different one. Elsewhere the saved one is the film.
          const drawing = entry.film ? (filmPrint(entry.film) ?? undefined) : drawings.get(entry.version);
          return {
            ...entry,
            path: `${where}/${SAVED_DIR}/${entry.file}`,
            visual: visual?.id ?? null,
            changed: drawing !== undefined && drawing !== entry.drawing,
          };
        })
        .sort((a, b) => b.saved.localeCompare(a.saved) || a.file.localeCompare(b.file));
      // A prototype is a project here once it holds a visual or a saved export.
      if (inPrototype && !projectVisuals.length && !saved.length) continue;
      projects.push({
        studioId: String(meta.studioId ?? ''),
        id: project,
        title: String(meta.title ?? project),
        line: String(meta.line ?? ''),
        visuals: projectVisuals.map(p => p.id),
        saved,
      });
      visuals.push(...projectVisuals);
    }
    // The board (src/visuals/featured.json): each entry names a visual by one of its versions, and the board draws its
    // pick. What an entry leaves out comes from the visual's project, so featuring a visual needs nothing more.
    const featured: FeaturedItem[] = [];
    const featuredFile = path.join(base, FEATURED_FILE);
    let entries: FeaturedEntry[] = [];
    if (fs.existsSync(featuredFile))
      try {
        const file = JSON.parse(fs.readFileSync(featuredFile, 'utf8')) as FeaturedFile;
        if (file.formatVersion !== 1 || !Array.isArray(file.featured)) throw new Error('shape');
        entries = file.featured;
      } catch {
        fail(`src/visuals/${FEATURED_FILE}`, 'should be { "formatVersion": 1, "featured": [{ "visual": "<version id>", … }] }.');
      }
    const seen = new Set<string>();
    for (const feature of entries) {
      const isFile = typeof feature === 'object' && feature !== null && 'file' in feature;
      const where = `${FEATURED_FILE}: "${isFile ? feature.file : feature?.visual}"`;
      const visual = isFile ? undefined : visuals.find(v => v.versions.some(version => version.studioId === feature?.visual));
      const file = isFile ? prototypeFile(root, feature.file) : null;
      if (isFile && !file) {
        fail(where, "is not the permanent address of a file in a prototype that isn't archived.");
        continue;
      }
      if (!isFile && !visual) {
        fail(where, "is not the permanent ID of any visual's version that isn't archived.");
        continue;
      }
      // Two entries naming versions of one visual, or one file, feature it twice.
      const id = visual?.id ?? featuredId(feature);
      if (seen.has(id)) fail(where, `features ${id}, which another entry already does.`);
      seen.add(id);
      if (visual && !visual.selected) fail(where, 'has no selected version to show: pick one first.');
      if (visual && shelved.has(visual.project)) fail(where, `is in ${visual.project}, which is archived: take it off the board or restore the project.`);
      if (isFile && !(feature.size?.width >= 320 && feature.size?.height >= 200))
        fail(where, 'needs "size": the width and height it\'s laid out at, such as { "width": 1440, "height": 900 }.');
      const project = visual && projects.find(p => p.id === visual.project)!;
      for (const key of ['line', 'title', 'summary'] as const)
        if (feature[key] !== undefined && typeof feature[key] !== 'string') fail(where, `gives "${key}" as something other than text.`);
      const defaults = project ? featuredDefaults(project) : featuredFileDefaults((feature as { file: string }).file, file!.title);
      const links = feature.links ?? defaults.links;
      if (!Array.isArray(links) || !links.length) fail(where, 'needs at least one link, or none written so it links to its project.');
      for (const link of Array.isArray(links) ? links : [])
        if (typeof link?.label !== 'string' || !link.label.trim()) fail(where, 'has a link without a label.');
        else if (!isFeaturedLink(link.href))
          fail(where, `links to "${link.href}": use a permanent Studio address or an https URL.`);
      // A clip lives in its visual's project, so the project's maintainers keep it and a rename carries it along.
      if (feature.clip && !project) fail(where, 'has a clip, which only a visual can have.');
      for (const file of feature.clip && project ? [feature.clip.video, feature.clip.poster] : [])
        if (typeof file !== 'string' || !CLIP_FILE.test(file))
          fail(where, `names its clip "${file}": give a path inside the project, like hosted-media/featured/${project!.id}.mp4.`);
        else if (!fs.existsSync(path.join(projectPath(root, project!.id), file))) fail(where, `is missing ${projectDir(project!.id)}/${file}.`);
      featured.push({
        ...(isFile ? { file: feature.file, size: feature.size } : { visual: feature.visual }),
        line: feature.line ?? defaults.line,
        title: feature.title ?? defaults.title,
        summary: feature.summary ?? defaults.summary,
        links: Array.isArray(links) ? links : [],
        clip: feature.clip && project
          ? { video: clipAddress(project.id, feature.clip.video), poster: clipAddress(project.id, feature.clip.poster) }
          : null,
      });
    }
    // Each version, where it's shown elsewhere (an embed, a canvas, the canvas command line): named by its visual and
    // drawn whole at its format, as on the visual's own page. The name is the navigation's for the visual's folder
    // (artifactLabel), "Missed Threats · v01".
    const nameOf = (folder: string) => nameFrom(folder.split('/').at(-1)!);
    const describes: Record<string, ArtifactDescription> = {};
    for (const visual of visuals)
      for (const version of visual.versions) {
        const format = FORMATS[version.format];
        describes[version.studioId] = {
          label: `${nameOf(visual.folder)} · ${fileOfVersion(version)}`,
          size: { name: format.label, width: format.width, height: format.height },
        };
      }
    // A picture of each visual's lead version, at its first format, which its card shows instead of drawing it live. It's
    // drawn from its own source (without its status and direction, which don't change how it looks) and what that imports.
    // What a version's film is now, so a cover is taken again when the film is made again.
    const filmOf = (visual: Visual, version: VisualVersion, format: FormatId) => {
      const address = version.film?.[format];
      if (!address) return [];
      const saved = projects.find(p => p.id === visual.project)?.saved.find(entry => entry.film === address);
      return [filmPrint(address) ?? saved?.drawing ?? 'no film'];
    };
    const covers: ModuleCoverRequest[] = visuals.map(visual => {
      const lead = leadOf(visual);
      const format = FORMATS[lead.format];
      const source = fs.readFileSync(pathOf(visual, lead.path), 'utf8');
      return {
        item: visual.projectStudioId,
        artifact: { path: lead.path, studioId: lead.studioId },
        width: format.width,
        height: format.height,
        ...(lead.still && { still: lead.still }),
        parts: [drawingHash(source), ...filmOf(visual, lead, lead.format)],
        inputs: [],
        importsOf: [pathOf(visual, lead.path)],
      };
    });
    // What a link to a project shows when it's shared: a visual drawn at a link preview's shape where one is (a link preview,
    // then the board's wide tile), otherwise its first visual at its own format, fitted to the card.
    const CARD_SHAPES: FormatId[] = ['share-card', 'board-wide'];
    const shares: ModuleCoverRequest[] = [];
    for (const project of new Set(visuals.map(visual => visual.project))) {
      const leads = visuals.filter(visual => visual.project === project).map(visual => ({ visual, lead: leadOf(visual) }));
      const carded = CARD_SHAPES.map(shape => leads.find(({ lead }) => lead.formats.includes(shape))).find(Boolean);
      const { visual, lead } = carded ?? leads[0]!;
      const format = CARD_SHAPES.find(shape => lead.formats.includes(shape)) ?? lead.format;
      const source = fs.readFileSync(pathOf(visual, lead.path), 'utf8');
      shares.push({
        item: visual.projectStudioId,
        artifact: { path: lead.path, studioId: lead.studioId },
        width: FORMATS[format].width,
        height: FORMATS[format].height,
        ...(lead.still && { still: lead.still }),
        ...(format !== lead.format && { search: `format=${format}` }),
        parts: [drawingHash(source), ...filmOf(visual, lead, format)],
        inputs: [],
        importsOf: [pathOf(visual, lead.path)],
      });
    }
    // A visual in a prototype is one of its artifacts, wherever they show.
    const folders: Record<string, FolderArtifact[]> = {};
    for (const visual of visuals.filter(visual => isPrototype(visual.project))) {
      const visualType = TYPES.find(type => type.id === visual.type);
      (folders[visual.projectStudioId] ??= []).push({
        path: visual.folder,
        lead: leadOf(visual).studioId,
        label: [visualType?.short, nameOf(visual.folder)].filter(Boolean).join(' · '),
        description: sizeAndType(visual, visualType),
        standing: standingOf(visual),
      });
    }
    return {
      data: { projects, visuals, types: TYPES, featured } satisfies VisualsContribution,
      errors,
      describes,
      folders,
      covers,
      shares,
    };
  },
} satisfies ModuleBuild<VisualsContribution>;
