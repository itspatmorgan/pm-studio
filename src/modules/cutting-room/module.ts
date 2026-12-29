import type { ModuleSpec } from '#studio/module';

// Cutting room: a folder beside the studio, on this computer and out of Git, where heavy experiments are made. No page; it
// is a command (node/cli.ts) and a warning in `pnpm check` (check.ts). See README.md.
export default {
  lib: false,
  id: 'cutting-room',
  label: 'Cutting room',
  version: '0.1.0',
  requires: '0.9.0',
  description: 'A folder beside the studio for heavy experiments, so only finished pieces come into it.',
  optional: true,
  worksWith: { media: 'Uploads a promoted piece as it comes in.' },
  instructions: [
    {
      path: 'skills/use-cutting-room/',
      when: 'asks to try, generate, record or edit audio, video, images or other heavy media, or asks where experiments and past iterations go',
    },
  ],
} satisfies ModuleSpec;
