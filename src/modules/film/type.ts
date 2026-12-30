import { defineFileType, resourceId } from '#studio/files';
import { folderFor, idIn, newVideo, problemsOf, withId } from './video.ts';

// A video: an edit of footage, played from its script so it can be directed as it plays. The file is OpenTimelineIO (video.ts).
export default defineFileType({
  capabilities: { source: true, create: true, fidelity: false, embeds: ['document', 'canvas', 'prototypes/card'], actions: [] },
  systemUsage: 'independent',
  inPrototype: true,
  inSystemContent: false,
  fallback: false,
  card: 'embed',
  label: 'Video',
  menu: { group: 'main', order: 60 },
  identity: {
    read(source) {
      const id = idIn(source);
      return id === undefined ? null : resourceId(id);
    },
    write(source, id) {
      return this.read(source) === resourceId(id) ? source : withId(source, id);
    },
  },
  extensions: ['.otio'],
  language: 'json',
  // It has nothing to play until its edit is made (`pnpm film <video> --new`), and its page says so.
  template: file => {
    const name = file.replace(/\.otio$/, '');
    return newVideo(name, `_film/${folderFor(name)}/screen`);
  },
  check: ({ source }) => problemsOf(source),
});
