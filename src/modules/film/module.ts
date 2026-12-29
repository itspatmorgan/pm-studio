import type { ModuleSpec } from '#studio/module';

// Film: films the studio's own pages from a script, a frame at a time, and cuts the take with a pointer and a camera. No
// page; a take is run as a program (film.ts), and a whole film is made by node/make.ts. A view shows a film with its library.
// See README.md.
export default {
  lib: true,
  id: 'film',
  label: 'Film',
  version: '0.1.0',
  requires: '0.5.0',
  description: 'Films prototypes and Studio pages from a script, frame by frame, for reels and posts.',
  optional: true,
  worksWith: { 'cutting-room': 'Keeps cuts and storyboards in the cutting room, outside the studio.' },
  instructions: [{ path: 'skills/film-take/', when: 'asks for a video, clip, reel or screen recording of a prototype or a Studio page' }],
} satisfies ModuleSpec;
