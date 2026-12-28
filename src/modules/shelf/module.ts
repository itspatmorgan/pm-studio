import type { ModuleSpec } from '#studio/module';

// Shelf: hosted files released for a public site to use, such as the images in a design system another site installs. No
// page; node/release.ts does it. See README.md.
export default {
  lib: false,
  id: 'shelf',
  label: 'Public shelf',
  version: '0.1.0',
  requires: '0.9.0',
  description: 'Releases hosted files to a public address, for a site that installs a design system from this studio.',
  optional: true,
} satisfies ModuleSpec;
