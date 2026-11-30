import type { ModuleSpec } from '#studio/module';

// Screens: a live frame of a page in this studio, at a screen width. A screen is a small file in a prototype
// (<name>.screen) that names an address, so a canvas can show the studio's real pages beside views, documents and
// notes, such as when Design Studio's own journeys are mapped in Design Studio. See README.md.
export default {
  lib: false,
  id: 'screens',
  label: 'Screens',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Live frames of this studio’s own pages, at a screen width, for mapping its journeys on a canvas.',
  optional: true,
  settings: { group: 'prototyping', order: 6 },
  instructions: [{ path: 'skills/use-screens/', when: 'asks to show a studio page on a canvas or map a studio journey' }],
} satisfies ModuleSpec;
