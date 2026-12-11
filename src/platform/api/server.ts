// #studio/server: running a module's dev-server routes outside the dev server, for a module's own tests. Node only.

/** Runs one of a module's routes with a made-up asker, a request body and a repository folder, and answers with a
 * status and a JSON body, exactly as the dev server would. */
export { callRoute } from '../node/lib/module-routes.ts';
/** What callRoute takes and answers. */
export type { RouteAnswer, RouteCall, RouteSection } from '../node/lib/module-routes.ts';
/** A view's own page, as the app embeds it: for drawing one view outside the app, such as a module's exports. */
export { previewUrl, type Config as PreviewConfig } from '../modules/view/preview/address.ts';
/** Whether a module is on in studio.config.json, for Node code that composes with an optional module without importing
 * it, such as Visuals exporting into hosted media while Media is on. */
export { moduleEnabled } from '../node/lib/modules.js';
