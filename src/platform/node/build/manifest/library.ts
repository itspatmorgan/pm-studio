// What the manifest says about everything but prototypes: the platform's, modules' and systems' instructions, context and
// skills, each system's components and tokens, and the reference documents. None of it reads a prototype, so a build after
// an edit inside one uses it as it was (build-manifest.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Manifest } from '../../../app/data/types.ts';
import { SYSTEM_CONTENT_KEY, SYSTEM_CONTENT_SECTIONS, TEAM_SYSTEMS_ROOT, contentId } from '../../../core/roots.ts';
import { systemContentMap } from '../../../modules/systems/content/map.ts';
import { systemContentProblems } from '../../../modules/systems/content/node/content-check.js';
import { systemInstructions } from '../../../modules/systems/content/node/instructions.js';
import { systemDocs } from '../../../modules/systems/node/docs.js';
import { PLATFORM_ID, PROTOTYPE_SYSTEMS, SYSTEM_SOURCES, SYSTEM_SPECS } from '../../../modules/systems/node/systems.js';
import { themeTokens } from '../../../modules/systems/themeTokens.ts';
import { knowledgeOwners, skillCatalog } from '../../lib/agent-skills.js';
import { systemTheme } from '../../lib/css-fit.js';
import { cssProblems } from '../../lib/css-scope.js';
import { frontmatter } from '../../lib/frontmatter.js';
import { ENABLED_MODULES, MODULES, MODULE_DIRS } from '../../lib/modules.js';
import { platformReferences } from '../../lib/platform-references.js';
import { scopePolicy } from '../../lib/scope.js';
import { systemLibraryInventory } from '../../lib/system-dependencies.js';
import { artifactsIn, checkArtifacts, inSystemContent } from './artifacts.ts';
import { record, type Out } from './recorded.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
// How many component doc gaps the build lists before summarizing the rest.
const DOC_WARNINGS = 5;

type Owner = NonNullable<Manifest['systemContent'][number]['owner']>;
// Its sections are shaped like prototypes, without the screens only a prototype has.
type Library = Pick<Manifest, 'systemContentMaps' | 'platformReferences' | 'systems' | 'skillCatalog'> & {
  systemContent: Omit<Manifest['systemContent'][number], 'screens'>[];
};

/** Works all of it out. `deploy` leaves archived systems out. */
export const readLibrary = ({ deploy }: { deploy: boolean }) =>
  record<Library>(out => {
    const owners = knowledgeOwners(ENABLED_MODULES, SYSTEM_SOURCES) as Owner[];
    const shown = owners.filter(
      ({ id, kind }) => !(deploy && kind === 'system' && SYSTEM_SPECS[id]?.status === 'archived'),
    );
    const content = instructionsOf(shown, out);
    const themeErrors = checkThemes(out);
    const described = describeSystems(deploy, out);
    return {
      errors: content.errors + themeErrors + described.errors,
      value: {
        systemContent: content.systemContent,
        systemContentMaps: content.systemContentMaps,
        systems: described.systems,
        platformReferences: platformReferences({
          root: ROOT,
          modules: Object.values(MODULES).filter(Boolean),
          enabled: ENABLED_MODULES.map(m => m.id),
          systemContent: content.systemContent,
          systemIdentities: Object.fromEntries(Object.entries(SYSTEM_SPECS).map(([key, spec]) => [key, spec.studioId])),
        }),
        skillCatalog: skillCatalog(ROOT, owners),
      },
    };
  });

// Context and skills belong to the platform, each enabled module, or a registered system.
function instructionsOf(owners: Owner[], out: Out) {
  let errors = 0;
  const systemContent: Library['systemContent'] = [];
  const systemContentMaps: Library['systemContentMaps'] = {};
  for (const owner of owners) {
    const system = owner.id;
    const base = path.join(ROOT, owner.root);
    for (const [section, { title, description }] of Object.entries(SYSTEM_CONTENT_SECTIONS)) {
      const dir = path.join(base, section);
      const artifacts = fs.existsSync(dir) ? artifactsIn(dir, '', inSystemContent) : [];
      for (const item of artifacts) {
        if (!item.path.endsWith('.md')) continue;
        const declared = frontmatter(fs.readFileSync(path.join(dir, item.path), 'utf8'))?.title;
        if (typeof declared === 'string' && declared.trim()) item.title = declared;
      }
      if (fs.existsSync(dir)) errors += checkArtifacts(dir, artifacts, out);
      systemContent.push({
        id: contentId(system, section),
        contributorKey: SYSTEM_CONTENT_KEY,
        title,
        description,
        contributor: '',
        created: null,
        system,
        owner,
        artifacts,
      });
    }
    for (const problem of systemContentProblems(base, { scoped: true })) {
      out.error('[manifest] ' + problem);
      errors++;
    }
    const contextDir = path.join(base, 'context');
    const context: Record<string, string> = {};
    const collect = (dir: string, prefix = '') => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name.startsWith('.')) continue;
        if (e.isDirectory()) collect(path.join(dir, e.name), prefix + e.name + '/');
        else if (e.isFile() && e.name.endsWith('.md'))
          context[prefix + e.name] = fs.readFileSync(path.join(dir, e.name), 'utf8');
      }
    };
    if (fs.existsSync(contextDir)) collect(contextDir);
    const skillsDir = path.join(base, 'skills');
    const skills = fs.existsSync(skillsDir)
      ? fs
          .readdirSync(skillsDir, { withFileTypes: true })
          .filter(
            e => e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(skillsDir, e.name, 'SKILL.md')),
          )
          .map(e => {
            const fm = frontmatter(fs.readFileSync(path.join(skillsDir, e.name, 'SKILL.md'), 'utf8')) ?? {};
            return { folder: e.name, name: String(fm.name ?? e.name), description: String(fm.description ?? '') };
          })
      : [];
    const instructions = systemInstructions({
      root: ROOT,
      systemRoot: owner.root,
      platform: owner.kind !== 'system',
      moduleDirs: Object.values(MODULE_DIRS),
    });
    const map = systemContentMap({ agents: instructions.agents, context, skills, root: owner.root });
    const missing = [...new Set([...map.missing, ...instructions.missing])];
    systemContentMaps[system] = { ...map, missing };
    for (const file of missing) {
      out.error('[manifest] Agent instructions link to ' + file + ', which is missing.');
      errors++;
    }
  }
  return { systemContent, systemContentMaps, errors };
}

// Each prototype system's theme.css may only set values under its own class, like
// .product-theme, so it can't leak into the app UI or another system.
function checkThemes(out: Out): number {
  let errors = 0;
  for (const [id, sys] of Object.entries(PROTOTYPE_SYSTEMS)) {
    const file = path.join(ROOT, sys.dir, 'styles', 'theme.css');
    if (!fs.existsSync(file)) {
      out.error(`[manifest] ${path.relative(ROOT, file)} is missing (the ${id} system's theme)`);
      errors++;
      continue;
    }
    const packageProblem = scopePolicy({
      root: ROOT,
      systems: PROTOTYPE_SYSTEMS,
      modules: ENABLED_MODULES,
    }).packageProblem;
    // A system with cssFitting: 'fit' is checked as Studio loads it, after fitting (src/platform/node/lib/css-fit.js).
    const theme = systemTheme({ root: ROOT, spec: sys, packageProblem });
    for (const problem of [
      ...theme.problems,
      ...cssProblems(fs.readFileSync(theme.file, 'utf8'), {
        file: theme.file,
        themeClass: sys.themeClass,
        packagePolicy: packageProblem,
      }),
    ]) {
      out.error(`[manifest] ${problem}`);
      errors++;
    }
  }
  return errors;
}

// Each system's components and tokens, for the Systems pages, and what its component pages lack
// (src/platform/modules/systems/docs.ts, themeTokens.ts). The app's own system (Platform) is one of them. By
// default a gap is a warning, and the first few are listed; docs: 'strict' fails the build and
// 'off' says nothing.
function describeSystems(deploy: boolean, out: Out) {
  let errors = 0;
  if (PLATFORM_ID in PROTOTYPE_SYSTEMS) {
    out.error(
      `[manifest] ${TEAM_SYSTEMS_ROOT}/${PLATFORM_ID}/: "${PLATFORM_ID}" is the app's own system, so a prototype system can't use that name`,
    );
    errors++;
  }
  const systems: Library['systems'] = {};
  for (const [id, sys] of Object.entries(SYSTEM_SOURCES)) {
    const dir = path.join(ROOT, sys.components);
    if (deploy && SYSTEM_SPECS[id]?.status === 'archived') continue;
    const { components, problems } = systemDocs(dir, sys);
    const themeFile = path.join(ROOT, sys.theme);
    const tokens = fs.existsSync(themeFile)
      ? themeTokens(
          SYSTEM_SPECS[id]
            ? systemTheme({ root: ROOT, spec: SYSTEM_SPECS[id] }).tokens
            : fs.readFileSync(themeFile, 'utf8'),
          sys.scope,
        )
      : [];
    systems[id] = {
      docs: sys.docs,
      origin: sys.origin,
      components,
      tokens,
      libraries: systemLibraryInventory(ROOT, id, SYSTEM_SPECS[id]),
    };
    if (sys.docs === 'off') continue;
    const lines = problems.map(p => `${path.relative(ROOT, path.join(dir, p.file!))}: ${p.message}`);
    if (sys.docs === 'strict') {
      for (const line of lines) out.error(`[manifest] ${line}`);
      errors += lines.length;
    } else {
      for (const line of lines.slice(0, DOC_WARNINGS)) out.warn(`[manifest] ${line}`);
      if (lines.length > DOC_WARNINGS)
        out.warn(
          `[manifest] ${id}: and ${lines.length - DOC_WARNINGS} more component doc gap(s). Set docs: 'strict' in the system's system.ts to fail the build on them.`,
        );
    }
  }
  return { systems, errors };
}
