import type { ModuleBuild } from '#studio/module';
import { FOLDER, MANIFEST, pull, readConfig } from './node/media.ts';
import { fetchCached, saveCached } from './node/cache.ts';

// Hosted files are downloaded before the manifest is built for pnpm dev or pnpm build, so every check and build step after
// it, such as another module's check that a file it names exists, finds them where they belong. Captured covers are kept in the
// bucket's cache (node/cache.ts), so a picture taken on one machine is shown on every other and on the published site.
export default {
  keeps: { folder: FOLDER, manifest: MANIFEST, takesFiles: () => Boolean(readConfig().gateway) },
  covers: {
    async fetch({ names, dir, out }) {
      const { gateway } = readConfig();
      return gateway ? fetchCached(gateway.replace(/\/+$/, ''), names, dir, out) : 0;
    },
    async save({ names, dir, out }) {
      const { gateway } = readConfig();
      return gateway ? saveCached(gateway.replace(/\/+$/, ''), names, dir, out) : true;
    },
  },
  async prepare({ root, out }) {
    const { gateway } = readConfig();
    if (!gateway) return;
    try {
      await pull(root, { gateway, log: message => out.log(message) });
    } catch (e) {
      out.warn(`media: ${(e as Error).message} Hosted files missing here won't load until \`pnpm media pull\` works.`);
    }
  },
} satisfies ModuleBuild;
