import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer, loadConfigFromFile } from 'vite';

// A Vite server on the studio's own config, for tests that load browser modules through it. It keeps its optimized
// dependencies in a cache of its own: in the studio's node_modules/.vite it would replace a running dev server's, under a
// new hash, and the next package a view needed would fail to load there.
// What a studio someone is working in needs, and a module loaded on its own doesn't: indexes and pictures kept up to date,
// every file's imports checked (pnpm check's own tests cover that), and styles.
const IDLE = /^(?:prototype-manifest-watch|studio-covers|prototype-import-guard|@tailwindcss\/.*)$/;
export async function studioViteServer() {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-test-vite-'));
  const command = { command: 'serve', mode: 'development' };
  const { config } = await loadConfigFromFile(
    command,
    path.resolve('vite.config.ts'),
    undefined,
    'silent',
    undefined,
    'native',
  );
  const server = await createServer({
    ...config,
    configFile: false,
    plugins: config.plugins.flat().filter(plugin => !IDLE.test(plugin?.name)),
    cacheDir,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  const close = server.close.bind(server);
  server.close = async () => {
    await close();
    fs.rmSync(cacheDir, { recursive: true, force: true });
  };
  return server;
}
