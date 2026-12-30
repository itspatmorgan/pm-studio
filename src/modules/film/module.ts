import type { ModuleSpec } from '#studio/module';

// Videos: films the studio's own pages from a script, a frame at a time, and cuts the take with a pointer and a camera. A
// video is an artifact of its prototype (<name>.otio, OpenTimelineIO), which opens as it plays from its script, to direct. `pnpm film` makes the
// finished files, and a view shows one with the library. See README.md.
export default {
  lib: true,
  id: 'film',
  label: 'Videos',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Videos of prototypes and Studio pages, filmed from a script and put together frame by frame, for reels and posts.',
  optional: true,
  settings: { group: 'prototyping', order: 7 },
  dependencies: { dialkit: '3.0.0' },
  worksWith: {
    'cutting-room': 'Keeps footage, cuts and storyboards in the cutting room, outside the studio.',
    media: 'Keeps a copy of a video’s footage for other computers, and downloads it when they work on the video.',
  },
  instructions: [{ path: 'skills/film-take/', when: 'asks for a video, clip, reel or screen recording of a prototype or a Studio page' }],
} satisfies ModuleSpec;
