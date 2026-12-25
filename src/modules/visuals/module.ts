import type { ModuleSpec } from '#studio/module';

// Visuals: the artifact type for brand and creative work. A visual is a view drawn at a named format, so it renders the same
// way on a board, in a peek, on a website, and in an exported still or clip. It lives in its prototype, as a folder of
// versions that shows as one artifact, with its own page. See README.md.
export default {
  lib: true,
  id: 'visuals',
  label: 'Visuals',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Brand and creative visuals in prototypes: each a view drawn at a named format, with its versions and visual type.',
  // exports.json is the record of a prototype's saved exports.
  folderArtifact: { data: ['exports.json'] },
  optional: true,
  instructions: [{ path: 'skills/use-visuals/', when: 'asks to make a visual, add a format, or draw a view at a format' }],
  // What other modules add while they're on. Visuals works without either (README, With Media).
  worksWith: {
    canvas: 'Add to canvas on a version’s menu, placing it on one of the prototype’s canvases.',
    media: 'Save to cloud: exports kept with the prototype for everyone with access to the repository, listed on its Exports page.',
  },
} satisfies ModuleSpec;
