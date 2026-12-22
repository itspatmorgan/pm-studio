import fs from 'node:fs';
import type { IncomingMessage } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import type { Plugin } from 'vite';
import { functionFile, isFunctionFile, writeInPrototype } from './files.ts';
import { askLive, liveQuery } from './node/live.ts';

const RUN = fileURLToPath(new URL('./run.ts', import.meta.url));
// Room for a few images sent inline.
const MAX_BODY = 20 * 1024 * 1024;

// Read on each request, so a key added to .env.local works without a restart.
function secretIn(root: string) {
  const file = path.join(root, '.env.local');
  const local = fs.existsSync(file) ? parseEnv(fs.readFileSync(file, 'utf8')) : {};
  return (name: string) => process.env[name]?.trim() || local[name]?.trim();
}

async function readBody(req: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk);
  }
  return size > MAX_BODY ? null : Buffer.concat(chunks).toString('utf8');
}

// Serves functions at POST <base>__functions/<prototype ID>/<name> while the dev server runs, and keeps their code out of
// the browser, in development and in the build.
export default function functions(): Plugin[] {
  const root = process.cwd();
  return [
    {
      name: 'studio-functions-boundary',
      enforce: 'pre',
      // A type-only import is gone by now, so anything that gets here would ship the function's code.
      load(id) {
        const file = id.split('?')[0]!;
        if (this.environment.config.consumer === 'client' && isFunctionFile(file))
          this.error(
            `${path.relative(root, file)} runs on the server, so a view can’t import it. Call it with callFunction from @module/functions, and import only its type (import type).`,
          );
        return null;
      },
    },
    {
      name: 'studio-functions',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(`${server.config.base}__functions`, async (req, res) => {
          const answer = (status: number, body: object) => {
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(body));
          };
          // Only the studio's own pages: another site open in this browser must not spend this machine's keys.
          if (req.headers['sec-fetch-site'] !== 'same-origin')
            return answer(403, { error: 'Only the studio can use this.' });
          const [, prototype = '', live, action = '', ...folder] = (req.url ?? '').split('?')[0]!.split('/');
          if (live === 'live') {
            // Reading is a GET and changing is a POST, so nothing changes by opening an address.
            const isRead = action === 'saved' || action === 'passes';
            if (req.method !== (isRead ? 'GET' : 'POST')) return answer(405, { error: 'That isn’t how to ask.' });
            try {
              const body = isRead ? {} : JSON.parse((await readBody(req)) || '{}');
              const query = liveQuery(prototype, action, folder.join('/'), body);
              if (!query) return answer(400, { error: 'That can’t be done on the live site.' });
              return answer(200, await askLive(root, query));
            } catch (error) {
              server.config.logger.error(`functions: ${error instanceof Error ? error.message : String(error)}`);
              return answer(502, { error: 'The live site couldn’t be reached. The dev server’s log says why.' });
            }
          }
          if (req.method !== 'POST') return answer(405, { error: 'Call a function with POST.' });
          const [, studioId = '', name = '', ...rest] = (req.url ?? '').split('?')[0]!.split('/');
          const file = rest.length ? null : functionFile(root, studioId, name);
          if (!file) return answer(404, { error: `This prototype has no function ${name}.` });
          const report = (error: unknown) => {
            const detail = error instanceof Error ? (error.stack ?? error.message) : String(error);
            server.config.logger.error(`functions: ${path.relative(root, file)}: ${detail}`);
          };
          try {
            const raw = await readBody(req);
            if (raw === null) return answer(413, { error: 'That’s too large to send.' });
            let body: unknown;
            try {
              body = JSON.parse(raw);
            } catch {
              return answer(400, { error: 'Send JSON.' });
            }
            // Both through Vite, so an edit takes effect on the next call and they share one FunctionError.
            const { runFunction } = (await server.ssrLoadModule(RUN)) as typeof import('./run.ts');
            const fn = (await server.ssrLoadModule(file)).default;
            const result = await runFunction(fn, {
              name,
              body,
              secret: secretIn(root),
              write: async (saved, content) => writeInPrototype(path.dirname(path.dirname(file)), saved, content),
              // Your own key, on your own machine.
              spend: async () => {},
              report,
            });
            answer(result.status, result.body);
          } catch (error) {
            report(error);
            answer(500, { error: `${name} couldn’t start. The dev server’s log says why.` });
          }
        });
      },
    },
  ];
}
