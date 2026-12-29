import type { ModuleSpec } from '#studio/module';

// Film: films the studio's own pages from a script, a frame at a time, and cuts the take with a pointer and a camera. A
// film's script is in its prototype, `pnpm film` makes it, and a view shows it with the library. While it's being worked on, it's on its
// prototype's Films page, only in a running studio. See README.md.
export default {
  lib: true,
  id: 'film',
  label: 'Film',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Films prototypes and Studio pages from a script, frame by frame, for reels and posts.',
  optional: true,
  worksWith: { 'cutting-room': 'Keeps footage, cuts and storyboards in the cutting room, outside the studio.' },
  instructions: [{ path: 'skills/film-take/', when: 'asks for a video, clip, reel or screen recording of a prototype or a Studio page' }],
} satisfies ModuleSpec;
