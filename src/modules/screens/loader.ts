// Screen files for the deployed site. ['/__studio_globs__/*'] is replaced by the list of patterns when Vite reads this
// file (src/platform/node/build/vite-globs-plugin.js).
export const screenFiles = import.meta.glob<string>(['/__studio_globs__/*'], { query: '?raw', import: 'default' });

if (import.meta.hot) import.meta.hot.accept();
