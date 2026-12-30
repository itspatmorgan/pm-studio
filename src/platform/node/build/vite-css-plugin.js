import fs from 'node:fs';
import postcss from 'postcss';
import { tailwindThemeProblems, themeInventory, themeAdapter, scopeUtilities } from '../lib/tailwind-theme.js';
import { SYSTEM_SPECS, refreshSystems } from '../../modules/systems/node/systems.js';
import { cssProblems } from '../lib/css-scope.js';
import { scopePolicy } from '../lib/scope.js';
import { systemTheme, fitPackageCss } from '../lib/css-fit.js';
import { ownPackageOf } from '../lib/system-dependencies.js';
// Fills in the two lists in the app's stylesheet (src/platform/app/styles.css) that depend on what is installed,
// so adding a design system or a module needs no edit to it. fonts.css beside it takes the themes too, for their fonts. CSS can't be given a list at run time, so the stylesheet
// has a marker where each goes and this puts the lines in as the file is read:
//   /* @studio:system-themes */   an @import of each design system's styles/theme.css (in either system root, src/platform/core/roots.ts)
//   /* @studio:data-files */      an @source not for the data in each folder of prototype-shaped folders: their meta.json
//                                  files, their documents (HTML in Markdown shows as text, so it has no classes), artifacts kept as JSON (a canvas), and the JSON and HTML in their helper
//                                  folders (`_data/`). Tailwind would otherwise scan it for class names, and rebuild
//                                  every style and reload the page each time something is saved there
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG, PROTOTYPE_DIRS } from '../lib/modules.js';
import { PROTOTYPE_SYSTEMS } from '../../modules/systems/node/systems.js';
import { systemRegistered } from '../../core/config.ts';
import { INSTALLED_FILE_TYPES } from '../lib/installed-file-types.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const STYLESHEET = path.join(ROOT, 'src', 'platform', 'app', 'styles.css');
const packageProblem = (...args) =>
  scopePolicy({ root: ROOT, systems: PROTOTYPE_SYSTEMS, modules: [] }).packageProblem(...args);
// Where each system's theme loads from: theme.css as written, or its fitted copy (src/platform/node/lib/css-fit.js).
/** A system's theme as Studio uses it: fitted when the system declares cssFitting 'fit', with its tokens flattened. */
export const themeOf = spec =>
  systemTheme({ root: ROOT, spec, packageProblem: spec.role === 'platform' ? undefined : packageProblem });
// The themes' fonts, apart from the styles, which are replaced as someone works (see the file).
const FONTS = path.join(ROOT, 'src', 'platform', 'app', 'fonts.css');
// Vite reads a stylesheet imported for its address (`?url`) as a module of its own, with no CSS in it.
const fileOf = id => (/[?&]url\b/.test(id) ? '' : path.resolve(id.split('?')[0]));

// In a build, each prototype system's styles are a stylesheet of their own, so a page downloads and applies only the
// ones it shows (src/platform/app/systems/systemStyles.ts). Each is this same stylesheet, built with `?system=<theme
// class>` and cut down to that system's rules; styles.css keeps the rest. The dev server and a downloaded prototype,
// which is one page, keep everything in one stylesheet.
const STYLES_MODULE = 'virtual:studio-system-styles';
const systemOf = id => new URLSearchParams(id.split('?')[1] ?? '').get('system');
const systemClasses = () => [
  ...inventories(true)
    .filter(system => system.role === 'prototype')
    .map(system => system.themeClass),
  'prototype-unstyled',
];
export function inventories(deploy = false) {
  return Object.entries(SYSTEM_SPECS)
    .filter(([id, spec]) => systemRegistered(CONFIG, id, spec.role) && (!deploy || spec.status !== 'archived'))
    .map(([id, spec]) => ({
      ...spec,
      inventory: inventoryOf(themeOf(spec), spec),
    }));
}
// What's worked out from a theme, kept while it's the same one (systemTheme returns the same object until it changes).
const keptFor = work => {
  const kept = new WeakMap();
  return (theme, spec) => {
    if (!kept.has(theme)) kept.set(theme, work(theme, spec));
    return kept.get(theme);
  };
};
const inventoryOf = keptFor((theme, spec) => themeInventory(theme.tokens, spec.themeClass));
const problemsOf = keptFor((theme, spec) => [
  ...theme.problems,
  ...(spec.role === 'platform'
    ? []
    : cssProblems(fs.readFileSync(theme.file, 'utf8'), {
        file: theme.file,
        themeClass: spec.themeClass,
        packagePolicy: packageProblem,
      })),
  ...tailwindThemeProblems(theme.tokens, { file: theme.file, ...spec }),
]);

// The artifacts that are JSON, such as a canvas. They're saved as someone works.
const jsonTypes = Object.values(INSTALLED_FILE_TYPES)
  .filter(type => type.language === 'json')
  .flatMap(type => type.extensions);

const rel = target => path.relative(path.dirname(STYLESHEET), target).split(path.sep).join('/');

function validateThemes() {
  const problems = Object.values(SYSTEM_SPECS).flatMap(spec => problemsOf(themeOf(spec), spec));
  if (problems.length) return problems.join('\n');
}

// CSS that a declared system package's own code imports (a component importing its stylesheet) is fitted for every
// system that declares the package and opts in with cssFitting: 'fit'. Other CSS in node_modules is left alone.
function packageNameOf(file) {
  for (let dir = path.dirname(file); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const manifest = path.join(dir, 'package.json');
    if (!fs.existsSync(manifest)) continue;
    const { name } = JSON.parse(fs.readFileSync(manifest, 'utf8'));
    if (name) return name;
  }
  return null;
}
function fittingClasses(name) {
  return Object.values(PROTOTYPE_SYSTEMS)
    .filter(spec => spec.cssFitting === 'fit' && (!deploy || spec.status !== 'archived'))
    .filter(spec => {
      const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, spec.dir, 'package.json'), 'utf8'));
      return Boolean(manifest.dependencies?.[name]);
    })
    .map(spec => spec.themeClass);
}
function fitImportedPackageCss(code, id) {
  const [file, query] = id.split('?');
  if (!file.endsWith('.css') || file.endsWith('.module.css') || (query && !/^(?:direct|used)(?:&|$)/.test(query)))
    return null;
  const installed = file.split(/[\\/]/).includes('node_modules');
  if (file.includes(`${path.sep}.studio-fit${path.sep}`)) return null;
  if (!installed && !Object.values(PROTOTYPE_SYSTEMS).some(spec => ownPackageOf(file, path.join(ROOT, spec.dir))))
    return null;
  const name = packageNameOf(file);
  const themeClasses = name ? fittingClasses(name) : [];
  if (!themeClasses.length) return null;
  const fitted = fitPackageCss(code, { file, themeClasses });
  return fitted === code ? null : fitted;
}

let deploy = false;
let apart = false;
export default function css() {
  return {
    name: 'studio-css',
    enforce: 'pre',
    configResolved(config) {
      refreshSystems();
      deploy = config.command === 'build';
      apart = deploy && !process.env.STUDIO_DOWNLOAD;
    },
    resolveId(id) {
      if (id === STYLES_MODULE) return `\0${STYLES_MODULE}`;
    },
    load(id) {
      if (id !== `\0${STYLES_MODULE}`) return;
      const classes = apart ? systemClasses() : [];
      const file = STYLESHEET.split(path.sep).join('/');
      return [
        ...classes.map((name, i) => `import url${i} from ${JSON.stringify(`${file}?system=${name}&url`)};`),
        `export default {${classes.map((name, i) => `${JSON.stringify(name)}: url${i}`).join(', ')}};`,
      ].join('\n');
    },
    handleHotUpdate(ctx) {
      if (ctx.file.endsWith('.css')) {
        const problem = validateThemes();
        if (problem) this.error(problem);
      }
    },
    transform(code, id) {
      const packageCss = fitImportedPackageCss(code, id);
      if (packageCss) return { code: packageCss, map: null };
      if (![STYLESHEET, FONTS].includes(fileOf(id))) return null;
      const problem = validateThemes();
      if (problem) this.error(problem);
      for (const system of Object.values(SYSTEM_SPECS))
        for (const input of themeOf(system).inputs) this.addWatchFile(input);
      const themes = Object.keys(PROTOTYPE_SYSTEMS)
        .filter(id => !deploy || PROTOTYPE_SYSTEMS[id].status !== 'archived')
        .map(id => `@import "${rel(themeOf(PROTOTYPE_SYSTEMS[id]).file)}";`)
        .join('\n');
      const dataFiles = [
        'meta.json',
        '*.md',
        '_*/**/*.json',
        '_*/**/*.html',
        ...jsonTypes.map(extension => `*${extension}`),
      ];
      const sources = ['prototypes', ...PROTOTYPE_DIRS.map(dir => path.basename(dir))]
        .flatMap(name => dataFiles.map(data => [name, data]))
        .map(([name, data]) => `@source not "${rel(path.join(ROOT, 'src', name))}/**/${data}";`)
        .join('\n');
      return {
        code: code
          .replace('/* @studio:tailwind-theme */', themeAdapter(inventories(deploy)))
          .replace('/* @studio:system-themes */', themes)
          .replace('/* @studio:data-files */', sources),
        map: null,
      };
    },
  };
}

/** Tailwind's Vite plugins, which leave the styles alone when an edit adds no class to them. Tailwind makes the stylesheet
 * depend on every file it reads for class names, so each edit to a view would rebuild all of it and hold the edit back
 * until the page had it. Asking Tailwind for its CSS again is quick; what comes after it, and loading it, is not. */
export function stylesWhenChanged(tailwind) {
  const generate = tailwind.find(plugin => plugin.name === '@tailwindcss/vite:generate:serve');
  if (!generate?.transform?.handler) throw new Error('Tailwind’s Vite plugin changed: update stylesWhenChanged.');
  const { handler } = generate.transform;
  // What Tailwind last read and wrote for the stylesheet, by its id.
  const made = new Map();
  generate.transform.handler = async function (code, id, ...rest) {
    const result = await handler.call(this, code, id, ...rest);
    if (this.environment.name === 'client' && fileOf(id) === STYLESHEET) made.set(id, { code, css: result?.code });
    return result;
  };
  const same = async (environment, id) => {
    const last = made.get(id);
    if (!last) return false;
    const result = await handler.call({ environment, addWatchFile() {} }, last.code, id);
    return result?.code === last.css;
  };
  return [
    {
      name: 'studio-styles-when-changed',
      apply: 'serve',
      hotUpdate: {
        order: 'pre',
        async handler({ file, modules }) {
          if (this.environment.name !== 'client' || !/\.[jt]sx?$/.test(file)) return;
          // The stylesheet depends on the file through an entry with no code of its own.
          const kept = [];
          for (const module of modules) {
            const importers = [...module.importers];
            const read = !module.id && importers.length && importers.every(importer => made.has(importer.id));
            const unchanged = read && (await Promise.all(importers.map(i => same(this.environment, i.id))));
            if (!unchanged || !unchanged.every(Boolean)) kept.push(module);
          }
          return kept.length === modules.length ? undefined : kept;
        },
      },
    },
    ...tailwind,
  ];
}

// Runs once the imports are in: fonts.css keeps only the @font-face rules. styles.css loses them below (scopedUtilities),
// where it's already parsed.
export function fontsApart() {
  return {
    name: 'studio-fonts-apart',
    transform(code, id) {
      return fileOf(id) === FONTS ? { code: splitFonts(code, 'fonts'), map: null } : null;
    },
  };
}

const takeFonts = root => {
  const fonts = [];
  root.walkAtRules(/^font-face$/i, rule => {
    fonts.push(rule.remove());
  });
  return fonts;
};

/** A stylesheet's font registrations alone, or everything but them. */
export function splitFonts(code, keep) {
  const root = postcss.parse(code);
  const fonts = takeFonts(root);
  return keep === 'fonts' ? postcss.root({ nodes: fonts }).toString() : root.toString();
}

export function scopedUtilities() {
  return {
    postcssPlugin: 'studio-system-utilities',
    Once(root) {
      if (fileOf(root.source?.input.file ?? '') === STYLESHEET) takeFonts(root);
      let utilities = false;
      root.walkAtRules('layer', layer => {
        if (layer.params === 'utilities' && layer.nodes) utilities = true;
      });
      if (!utilities) return;
      scopeUtilities(root, inventories(deploy));
      const id = root.source?.input.file ?? '';
      if (apart && fileOf(id) === STYLESHEET) keepSystem(root, systemClasses(), systemOf(id));
    },
  };
}

/** Cuts the whole stylesheet down to one system's rules (`keep`, its theme class), or to what belongs to none of them.
 * A system owns its utilities' `@scope` and the unlayered rules that start at its theme class. Anything else, such as
 * a rule for two systems, stays with the styles every page has. */
export function keepSystem(root, classes, keep) {
  const starts = (selector, name) => new RegExp(`^\\(?\\s*\\.${name}(?![\\w-])`).test(selector.trim());
  const ownerOf = node => {
    if (node.type === 'rule')
      return classes.find(name => name !== 'prototype-unstyled' && node.selectors.every(s => starts(s, name)));
    if (node.type !== 'atrule') return undefined;
    if (node.name === 'scope') return classes.find(name => starts(node.params, name));
    if (!['media', 'supports', 'container'].includes(node.name) || !node.nodes) return undefined;
    const owners = new Set(node.nodes.filter(child => child.type !== 'comment').map(ownerOf));
    return owners.size === 1 ? [...owners][0] : undefined;
  };
  // A system's stylesheet comes first in the page, so it has to put the layers in the order the styles do.
  const layers = new Set();
  root.walkAtRules('layer', layer => {
    if (layer.parent === root) for (const name of layer.params.split(',')) if (name.trim()) layers.add(name.trim());
  });
  const cut = parent => {
    for (const node of [...parent.nodes]) {
      if (node.type === 'atrule' && node.name === 'layer' && node.params === 'utilities' && node.nodes) {
        cut(node);
        if (!node.nodes.length) node.remove();
      } else if ((ownerOf(node) ?? null) !== (keep ?? null)) node.remove();
    }
  };
  cut(root);
  if (keep && layers.size) root.prepend(postcss.atRule({ name: 'layer', params: [...layers].join(', ') }));
}
