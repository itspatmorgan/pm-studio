// Video files for the deployed site. ['/__studio_globs__/*'] is replaced by the list of patterns when Vite reads this
// file (src/platform/node/build/vite-globs-plugin.js), and `?film` adds each one's finished version (vite.ts).
export const videoFiles = import.meta.glob<{ source: string; src?: string; still?: string }>(['/__studio_globs__/*'], { query: '?film', import: 'default' });

if (import.meta.hot) import.meta.hot.accept();
