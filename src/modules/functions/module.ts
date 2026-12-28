import type { ModuleSpec } from '#studio/module';

// Functions: server code a prototype keeps in its own _functions/ folder, for work a browser can't do, such as calling a
// model with a secret key. The dev server runs it (vite.ts), and the published site runs the ones that say so (site/). See README.md.
export default {
  lib: true,
  id: 'functions',
  label: 'Functions',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Server code for prototypes, such as calling a model with a secret key, kept in the prototype’s folder.',
  optional: true,
  // Wrangler runs published functions on Cloudflare, and deploys the site.
  dependencies: { wrangler: '^4.171.0' },
  settings: { group: 'prototyping', order: 7 },
  instructions: [
    {
      path: 'skills/write-function/',
      when: 'asks for a prototype to call a model or another service with a secret key, or to run code on a server',
    },
  ],
} satisfies ModuleSpec;
