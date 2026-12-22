// Bundles every prototype's functions for the published site's Worker, before Wrangler bundles that (`build` in
// wrangler.jsonc). Vite does it, so a function can import what a view can, such as data that names a picture. Which of
// them run there is each function's own to say (`published`). Archived prototypes aren't on the site, so neither are
// their functions.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import { publishable } from '../files.ts';

const root = process.cwd();
const folder = path.join(root, 'node_modules/.cache/studio-functions');
const imports: string[] = [];
const entries = publishable(root).map(({ studioId, functions }) => {
  const names = functions.map(({ name, file }) => {
    const id = `f${imports.length}`;
    imports.push(`import ${id} from ${JSON.stringify(file)};`);
    return `${JSON.stringify(name)}: ${id}`;
  });
  return `  ${JSON.stringify(studioId)}: { ${names.join(', ')} },`;
});
fs.mkdirSync(folder, { recursive: true });
const entry = path.join(folder, 'worker.js');
// The code that runs them goes in the same bundle, so they share one FunctionError.
fs.writeFileSync(
  entry,
  `import { callPublished } from ${JSON.stringify(path.join(root, 'src/modules/functions/site/worker.ts'))};
${imports.join('\n')}
const functions = {
${entries.join('\n')}
};
export default (request, env) => callPublished(request, env, functions);
`,
);

await build({
  root,
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  resolve: {
    alias: {
      '@module/functions': path.join(root, 'src/modules/functions/lib/define.ts'),
      '@': path.join(root, 'src'),
    },
  },
  ssr: { target: 'webworker', noExternal: true },
  build: { ssr: entry, outDir: path.join(folder, 'dist'), emptyOutDir: true, minify: false },
});
