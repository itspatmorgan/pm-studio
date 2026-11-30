// Every point where a module adds to Design Studio, in one list: the members of the three contracts a module fills in
// with code (app.tsx, a file type's open.tsx, build.ts) and the files the platform runs whole. Each says where it runs
// and how settled it is. The types make the list complete: a member added to ModuleApp, FileTypeModule or ModuleBuild
// without an entry here fails typecheck. `pnpm studio sync` writes the reference in context/modules.md from it
// (node/lib/extension-reference.js), and `--check` fails when that reference is stale.
//
// A new point is added when a second real consumer needs it, and stays experimental until one exists.
import type { ModuleApp } from '../../app/modules.ts';
import type { FileTypeModule } from '../../app/data/fileTypeModule.ts';
import type { ModuleBuild } from './index.ts';

/** Where a point's code runs: the app (local and the published site), the app while running locally only, the local
 * dev server, or Node (manifest builds, checks, commands). */
export type PointRuns = 'app' | 'local app' | 'dev server' | 'node';
/** How settled its contract is: stable, the platform's current 0.x contract, or experimental (one consumer so far). */
export type PointStatus = 'stable' | '0.x' | 'experimental';
export type ExtensionPoint = { runs: PointRuns; status: PointStatus; summary: string };

type SectionItem = NonNullable<ModuleApp['sectionItem']>;

const app = {
  icon: { runs: 'app', status: '0.x', summary: "The rail button's icon." },
  navLabel: {
    runs: 'app',
    status: '0.x',
    summary: 'A shorter navigation label, when the declared name describes a broader capability.',
  },
  rail: {
    runs: 'app',
    status: '0.x',
    summary:
      'Where its rail button sits: `top`, `bottom`, or `none` for a module that adds to Home without a destination.',
  },
  order: {
    runs: 'app',
    status: '0.x',
    summary: 'Its place among the modules, low first: the rail, the palette and the routes follow it.',
  },
  localOnly: {
    runs: 'app',
    status: '0.x',
    summary:
      'Keeps all of its app contributions (rail, routes, Home, search) to local development; published sites omit them.',
  },
  routes: {
    runs: 'app',
    status: '0.x',
    summary: 'Routes it adds under the root, at addresses that start with its section key.',
  },
  useActions: {
    runs: 'app',
    status: '0.x',
    summary:
      'Entries it adds to an item\'s "…" menu, on its card and in its navigation. A hook, called for every item menu.',
  },
  artifactActions: {
    runs: 'app',
    status: '0.x',
    summary:
      "Entries it adds to a file's menu in the navigation, for file types it doesn't own, with IDs that start with its own.",
  },
  overview: {
    runs: 'app',
    status: '0.x',
    summary: 'A block of its own on the front page, usually a few of its items.',
  },
  homeOrder: {
    runs: 'app',
    status: '0.x',
    summary: 'Where its front page block sits, locally and on the published site, when that differs from `order`.',
  },
  homeBoard: {
    runs: 'app',
    status: 'experimental',
    summary: "A full-width area under the front page's panel, for a contribution that is visual rather than a list.",
  },
  places: { runs: 'app', status: '0.x', summary: "Entries it adds to the ⌘K palette's Places group." },
  palette: { runs: 'app', status: '0.x', summary: 'Groups of its own in the ⌘K palette.' },
  paletteOrder: {
    runs: 'app',
    status: '0.x',
    summary: "Where its palette groups sit among the other modules', when that differs from `order`.",
  },
  sectionItem: {
    runs: 'app',
    status: 'experimental',
    summary: 'How the items of its section open, for items that need more than the prototype viewer (members below).',
  },
  landing: {
    runs: 'app',
    status: 'stable',
    summary: 'Where the shared `/documentation` address opens, or undefined to leave the default.',
  },
} satisfies { [K in keyof Required<ModuleApp>]: ExtensionPoint };

const sectionItem = {
  policy: {
    runs: 'app',
    status: 'experimental',
    summary: "Adjusts the item's navigation, given the prototype policy: badges, an order, fixed folders.",
  },
  landing: {
    runs: 'app',
    status: 'experimental',
    summary: "The module's own page for an item, at the item's address, in place of its first file.",
  },
  shows: {
    runs: 'app',
    status: 'experimental',
    summary: 'The files that page shows in place of the viewer, so opening one from the navigation opens it there.',
  },
  describe: {
    runs: 'app',
    status: 'experimental',
    summary: "A file's name and fixed size where it's shown elsewhere: an embed, a canvas.",
  },
  omitActions: {
    runs: 'app',
    status: 'experimental',
    summary: "The platform's item actions its items' menus leave out, for items they don't fit.",
  },
} satisfies { [K in keyof Required<SectionItem>]: ExtensionPoint };

const fileType = {
  icon: { runs: 'app', status: '0.x', summary: "The type's icon in the navigation." },
  load: { runs: 'app', status: '0.x', summary: "Loads a file before its page renders; undefined when it isn't there." },
  Page: { runs: 'app', status: '0.x', summary: "The file's own page." },
  Embed: {
    runs: 'app',
    status: '0.x',
    summary: 'The file shown inside another (a document, a canvas), as its capabilities declare.',
  },
  EmbedPending: { runs: 'app', status: '0.x', summary: 'What an embed shows while its Embed loads.' },
  actions: { runs: 'app', status: '0.x', summary: "Entries its files' menus offer, each with its own availability." },
  place: {
    runs: 'app',
    status: 'experimental',
    summary:
      'Puts another file of the same item into a file of this type (a canvas places it on itself). Called through `placeArtifact`.',
  },
} satisfies { [K in keyof Required<FileTypeModule>]: ExtensionPoint };

const build = {
  manifest: {
    runs: 'node',
    status: 'experimental',
    summary: "Returns the module's data for the manifest, read in the app with `contribution<Data>`.",
  },
  watch: {
    runs: 'dev server',
    status: 'experimental',
    summary: 'Folders whose Markdown changes rebuild the manifest.',
  },
  records: {
    runs: 'dev server',
    status: 'experimental',
    summary: "File names it reads inside its section's items; an edit to one rebuilds the manifest.",
  },
  sourceFiles: {
    runs: 'node',
    status: 'experimental',
    summary: 'Files of its data the Documentation surface may open for editing.',
  },
  assets: {
    runs: 'node',
    status: 'experimental',
    summary: 'Named JSON assets built apart from the manifest and loaded lazily in the app (`loadModuleAsset`).',
  },
} satisfies { [K in keyof Required<ModuleBuild>]: ExtensionPoint };

const files = {
  'type.ts': {
    runs: 'node',
    status: '0.x',
    summary: 'A file type it owns: its extensions, capabilities, checks and template (`defineFileType`).',
  },
  'server.ts': {
    runs: 'dev server',
    status: '0.x',
    summary:
      'Local routes at `POST /__studio/<module>/<route>`, given who is asking. The published site has no server.',
  },
  'check.ts': { runs: 'node', status: '0.x', summary: 'Its own problems, added to `pnpm check` while it is on.' },
  'references.ts': {
    runs: 'node',
    status: '0.x',
    summary: 'How moving or copying a file rewrites references in the source formats it adds.',
  },
  'detach.ts': {
    runs: 'node',
    status: '0.x',
    summary: "Rewrites one file's use of its library into plain code, run by removal.",
  },
  'lib/index.ts': {
    runs: 'app',
    status: '0.x',
    summary: 'Its public library, as `@module/<id>`, when it declares `lib: true`.',
  },
  'lib/off.ts': {
    runs: 'app',
    status: '0.x',
    summary: 'The same library while the module is off: the same exports, no Studio behavior.',
  },
} satisfies Record<string, ExtensionPoint>;

/** The inventory, grouped by where a module writes each point. */
export const EXTENSION_POINTS = {
  'app.tsx (ModuleApp)': app,
  'app.tsx (ModuleApp.sectionItem)': sectionItem,
  'open.tsx (FileTypeModule)': fileType,
  'build.ts (ModuleBuild)': build,
  'Files the platform runs whole': files,
} as const satisfies Record<string, Record<string, ExtensionPoint>>;
