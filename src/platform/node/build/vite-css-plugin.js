import fs from 'node:fs';
import postcss from 'postcss';
import { tailwindThemeProblems, themeInventory, themeAdapter, scopeThemeUtilities } from '../lib/tailwind-theme.js';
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
//                                  files, artifacts kept as JSON (a canvas), and the JSON and HTML in their helper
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
const packageProblem = () => scopePolicy({ root: ROOT, systems: PROTOTYPE_SYSTEMS, modules: [] }).packageProblem;
// Where each system's theme loads from: theme.css as written, or its fitted copy (src/platform/node/lib/css-fit.js).
/** A system's theme as Studio uses it: fitted when the system declares cssFitting 'fit', with its tokens flattened. */
export const themeOf = spec =>
  systemTheme({ root: ROOT, spec, packageProblem: spec.role === 'platform' ? undefined : packageProblem() });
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
      inventory: themeInventory(themeOf(spec).tokens, spec.themeClass),
    }));
}

// The artifacts that are JSON, such as a canvas. They're saved as someone works.
const jsonTypes = Object.values(INSTALLED_FILE_TYPES)
  .filter(type => type.language === 'json')
  .flatMap(type => type.extensions);

const rel = target => path.relative(path.dirname(STYLESHEET), target).split(path.sep).join('/');

function validateThemes() {
  const problems = Object.keys(SYSTEM_SPECS).flatMap(id => {
    const theme = themeOf(SYSTEM_SPECS[id]);
    const file = theme.file;
    return [
      ...theme.problems,
      ...(SYSTEM_SPECS[id].role === 'platform'
        ? []
        : cssProblems(fs.readFileSync(file, 'utf8'), {
            file,
            themeClass: SYSTEM_SPECS[id].themeClass,
            packagePolicy: packageProblem(),
          })),
      ...tailwindThemeProblems(theme.tokens, { file, ...SYSTEM_SPECS[id] }),
    ];
  });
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
      const dataFiles = ['meta.json', '_*/**/*.json', '_*/**/*.html', ...jsonTypes.map(extension => `*${extension}`)];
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

// Runs once the imports are in: fonts.css keeps only the @font-face rules, and styles.css has none.
export function fontsApart() {
  return {
    name: 'studio-fonts-apart',
    transform(code, id) {
      const file = fileOf(id);
      if (file !== STYLESHEET && file !== FONTS) return null;
      return { code: splitFonts(code, file === FONTS ? 'fonts' : 'styles'), map: null };
    },
  };
}

/** A stylesheet's font registrations alone, or everything but them. */
export function splitFonts(code, keep) {
  const root = postcss.parse(code);
  const fonts = [];
  root.walkAtRules(/^font-face$/i, rule => {
    fonts.push(rule.remove());
  });
  return keep === 'fonts' ? postcss.root({ nodes: fonts }).toString() : root.toString();
}

export function scopedUtilities() {
  return {
    postcssPlugin: 'studio-system-utilities',
    Once(root) {
      let utilities = false;
      root.walkAtRules('layer', layer => {
        if (layer.params === 'utilities' && layer.nodes) utilities = true;
      });
      if (!utilities) return;
      const scoped = postcss.parse(scopeThemeUtilities(root.toString(), inventories(deploy)), {
        from: root.source?.input.file,
      });
      root.removeAll();
      root.append(scoped.nodes);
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
