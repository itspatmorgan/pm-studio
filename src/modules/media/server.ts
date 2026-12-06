// Media's one route, while the app runs locally (POST /__studio/media/status): how the files at the paths it's given stand
// with the bucket, for the app's cloud marks (app.tsx, ModuleApp.useFileStatus). Reading only, for any contributor.
import { defineRoutes, objectInput, RouteError } from '#studio/module';
import { fileStates } from './node/media.ts';

const MAX_PATHS = 500;
const RELATIVE = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[\w@ .+()/-]{1,512}$/;

export default defineRoutes({
  status: {
    allow: 'contributor',
    input: (body: unknown) => {
      const { paths } = objectInput(body);
      if (!Array.isArray(paths) || paths.length > MAX_PATHS || !paths.every(p => typeof p === 'string' && RELATIVE.test(p)))
        throw new RouteError(`Give up to ${MAX_PATHS} repository paths.`);
      return { paths: paths as string[] };
    },
    run: async ({ input: { paths }, root }) => ({ files: await fileStates(root, paths) }),
  },
});
