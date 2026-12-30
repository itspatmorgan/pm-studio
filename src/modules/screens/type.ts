import { defineFileType, jsonIdentityMetadata } from '#studio/files';
import { problemsOf } from './screen.ts';

// A screen: a page of this studio at a screen width, as a small JSON file (<name>.screen). On a canvas or in a
// document it is a live, inert frame of that page; opened, it is the page itself, framed at its width.
export default defineFileType({
  capabilities: { source: true, create: true, fidelity: false, embeds: ['document', 'canvas'], actions: [] },
  systemUsage: 'independent',
  inPrototype: true,
  inSystemContent: false,
  fallback: false,
  label: 'Screen',
  menu: { group: 'more', order: 10 },
  identity: jsonIdentityMetadata,
  extensions: ['.screen'],
  language: 'json',
  template: () => `${JSON.stringify({ address: '/', width: 1440 }, null, 2)}\n`,
  check: ({ source }) => problemsOf(source),
});
