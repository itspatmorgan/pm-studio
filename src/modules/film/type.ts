import { defineFileType, resourceId } from '#studio/files';
import { idIn, problemsOf, withId } from './video.ts';

// A video: an edit of footage, played from its script so it can be directed as it plays. The file is OpenTimelineIO (video.ts).
export default defineFileType({
  capabilities: { source: true, create: false, fidelity: false, embeds: ['document', 'canvas', 'prototypes/card'], actions: [] },
  systemUsage: 'independent',
  inPrototype: true,
  inSystemContent: false,
  fallback: false,
  card: 'embed',
  label: 'Video',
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
  check: ({ source }) => problemsOf(source),
});
