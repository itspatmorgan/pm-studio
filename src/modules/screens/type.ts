import { defineFileType, jsonIdentityMetadata } from '#studio/files';
import { parseScreen, problemsOf, screenAddress } from './screen.ts';

// A screen: a page of this studio at a screen width, as a small JSON file (<name>.screen). On a canvas or in a
// document it is a live, inert frame of that page; opened, it is the page itself, framed at its width.
export default defineFileType({
  capabilities: { source: true, create: true, fidelity: false, embeds: ['document', 'canvas'], actions: [] },
  systemUsage: 'independent',
  inPrototype: true,
  inSystemContent: false,
  fallback: false,
  label: 'Screen',
  identity: jsonIdentityMetadata,
  extensions: ['.screen'],
  language: 'json',
  template: () => `${JSON.stringify({ address: '/', width: 1440 }, null, 2)}\n`,
  // A card or a shared link shows the page itself, light, in the frame the studio declares.
  cover: source => {
    const screen = parseScreen(source);
    return screen && { address: screenAddress({ ...screen, theme: 'light', frame: undefined }), width: screen.width };
  },
  check: ({ source }) => problemsOf(source),
});
