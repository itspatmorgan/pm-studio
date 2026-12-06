import type { ModuleSpec } from '#studio/module';

// Media: files in any hosted-media/ folder live in object storage behind a gateway instead of in Git, at their usual paths.
// No page; it works through the dev server and the build (vite.ts), `pnpm media` (node/cli.ts) and `pnpm check`
// (check.ts). See README.md.
export default {
  lib: false,
  id: 'media',
  label: 'Media',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Keeps large media in a private bucket instead of Git, at its usual path, with access that follows the repository.',
  optional: true,
  // Wrangler deploys the gateway (`pnpm media setup`); the studio never runs it otherwise.
  dependencies: { wrangler: '^4.171.0' },
  instructions: [{ path: 'skills/use-media/', when: 'adds large media (video, recordings, big images, exports) or asks about hosted media' }],
} satisfies ModuleSpec;
