import type { ModuleSpec } from '#studio/module';

// Story: a page's story as a document, written from its storyboard canvas. No page; it works through the dev server
// (vite.ts) and node/story.ts. See README.md.
export default {
  lib: false,
  id: 'story',
  label: 'Story',
  version: '0.1.0',
  requires: '0.8.0',
  description: 'Keeps a case study’s or product page’s story in step with its storyboard canvas.',
  optional: true,
  instructions: [{ path: 'skills/write-story/', when: 'asks for a case study’s or a product page’s prototype, its storyboard or its story' }],
} satisfies ModuleSpec;
