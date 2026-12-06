import type { ModuleBuild } from '#studio/module';
import { pull, readConfig } from './node/media.ts';

// Hosted files are downloaded before the manifest is built for pnpm dev or pnpm build, so every check and build step after
// it, such as Visuals' check that each Featured clip exists, finds them where they belong.
export default {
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
