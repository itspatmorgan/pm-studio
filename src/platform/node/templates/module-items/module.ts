import type { ModuleSpec } from '#studio/module';

// __LABEL__. This file says what the module is and what it adds: a section of items at /__ID__, kept in src/__ID__/,
// one folder each, like a prototype's. Every field of the item type is written out; change them to fit
// (src/platform/context/modules.md, "Item types").
export default {
  lib: false,
  id: '__ID__',
  label: '__LABEL__',
  version: '0.1.0',
  requires: '__REQUIRES__',
  description: 'Say what __LABEL__ adds, in one sentence.',
  optional: true,
  section: {
    key: '__ID__',
    folder: 'src/__ID__',
    items: {
      // What one item is called, and many. Menus and dialogs say it ("Rename item").
      noun: { one: 'item', many: 'items' },
      // The people an item's meta.json lists change it; whoever starts one is its first.
      authority: 'maintainers',
      grouping: 'none',
      standalone: false,
      // Whether its items are drawn with a design system each is assigned, like a prototype; "none" shows no system.
      system: 'none',
      // The platform's actions its menus offer, listed so a new one never appears unasked.
      actions: ['reveal', 'copyLink', 'rename', 'archive', 'delete'],
      // What an item's "+" offers, folders kept last, the heading over its files, and the data files beside each item's
      // meta.json that build.ts reads, so an edit to one shows at once (like ['references.json']).
      files: { offer: 'all', last: [], heading: 'Files', data: [] },
    },
  },
  instructions: [{ path: 'skills/use-__ID__/', when: 'asks about __LABEL__' }],
} satisfies ModuleSpec;
