import type { ModuleSpec } from '#studio/module';

// Visuals: the foundation for brand and creative visuals. A visual is a view drawn at a named format, so the same visual
// renders the same way on a board, in a peek, on the website, and in an exported still or clip. Visuals live in their own
// section, src/visuals/<project>/, one folder per project with a folder of versions for each visual. See README.md.
export default {
  lib: true,
  id: 'visuals',
  label: 'Visuals',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Brand and creative visuals in projects: each visual a view drawn at a named format, with its versions and visual type.',
  // One folder per project (src/visuals/<project>/), opened at /visuals/<project> like a prototype, changed by its
  // maintainers. featured.json, the front page's board, and featured-scenes.js, how its clips are recorded, are the
  // studio's: its Admins change them.
  section: {
    key: 'visuals',
    folder: 'src/visuals',
    items: {
      noun: { one: 'project', many: 'projects' },
      authority: 'maintainers',
      grouping: 'none',
      system: 'assigned',
      // Reveal in Finder stays, so a project's files are always a click away; its items hide nothing (no Show all files),
      // and a project isn't downloaded or duplicated as one file.
      actions: ['reveal', 'copyLink', 'rename', 'archive', 'delete'],
      // A visual is made with its own dialog (app.tsx); the "+" also offers a document, a canvas or a folder.
      // hosted-media/ (where saved exports go) stays last; exports.json, their record, is read by the build.
      files: { offer: ['document', 'canvas', 'folder'], last: ['hosted-media'], heading: 'Artifacts', data: ['exports.json'] },
    },
    // The front page's board and its clips' scenes: the Admins'.
    owns: ['featured.json', 'featured-scenes.js'],
  },
  // A visual is an artifact of a prototype: a folder of versions that shows as one thing. exports.json is the record of a
  // prototype's saved exports.
  folderArtifact: { noun: { one: 'visual', many: 'visuals' }, data: ['exports.json'] },
  optional: true,
  // A board: a page of visuals shown live, each one its own origin, such as Featured on the front page.
  hosts: [{ id: 'visuals/board', scopes: ['prototype'], references: 'same-prototype', fileTypes: ['view', 'screens'] }],
  instructions: [{ path: 'skills/use-visuals/', when: 'asks to make a visual, add a format, or draw a view at a format' }],
  // What other modules add while they're on. Visuals works without either (README, With Media).
  worksWith: {
    canvas: 'Add to canvas on a version’s menu, placing it on one of the project’s canvases.',
    media: 'Save to cloud: exports kept with the project for everyone with access to the repository, listed on its Exports page.',
  },
} satisfies ModuleSpec;
