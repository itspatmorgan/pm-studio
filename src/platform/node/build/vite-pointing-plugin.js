// Answers `pnpm studio here` during `pnpm dev`: asks the open pages of this studio what's open and selected on them, and
// gives the one used last (src/platform/context/pointing.md). Nothing is kept: a page is read when an agent asks.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { SourceMap } from 'node:module';
import path from 'node:path';
import { runningFile } from '../lib/running.js';
import { sameOrigin, send } from './files/http.js';

// How long a first page has to answer, and any others after it.
const WAIT = 1000;
const REST = 80;
// How long someone has to click what they mean.
const CLICK = 60_000;
const LOOPBACK = /^(127\.|::1$|::ffff:127\.)/;

export default function pointing(root) {
  return {
    name: 'studio-pointing',
    apply: 'serve',
    configureServer(server) {
      const waiting = new Map();
      server.ws.on('studio:pointed', answer => waiting.get(answer?.ask)?.(answer));

      const ask = () =>
        new Promise(resolve => {
          const id = crypto.randomUUID();
          const answers = [];
          const done = () => {
            waiting.delete(id);
            resolve(answers.sort((a, b) => b.visible - a.visible || b.used - a.used)[0] ?? null);
          };
          let timer = setTimeout(done, WAIT);
          waiting.set(id, answer => {
            if (answers.push(answer) > 1) return;
            clearTimeout(timer);
            timer = setTimeout(done, REST);
          });
          server.ws.send({ type: 'custom', event: 'studio:pointing', data: { ask: id } });
        });

      // Has them click what they mean on that page, and answers once they have. Called off if the agent stops waiting.
      const click = ({ page }, gone) =>
        new Promise(resolve => {
          const id = crypto.randomUUID();
          const point = start =>
            server.ws.send({ type: 'custom', event: 'studio:point', data: { ask: id, on: page, start } });
          const done = answer => {
            clearTimeout(timer);
            waiting.delete(id);
            if (!answer) point(false);
            resolve(answer ?? null);
          };
          const timer = setTimeout(done, CLICK);
          gone(() => waiting.has(id) && done());
          waiting.set(id, done);
          point(true);
        });

      // The line in the file, from the line in the code Vite served for it.
      const inFile = async ({ name, at, line, column }) => {
        const module = await server.environments.client.moduleGraph.getModuleByUrl(at.slice('src'.length));
        const map = module?.transformResult?.map;
        const found = map?.mappings && new SourceMap(map).findEntry(line - 1, column - 1);
        return { name, at: found?.originalLine >= 0 ? `${at}:${found.originalLine + 1}` : at };
      };

      server.middlewares.use('/__studio/here', async (req, res) => {
        // For the studio's own page, or a command on this computer: a browser always says where a request comes from.
        const command = !req.headers['sec-fetch-site'] && LOOPBACK.test(req.socket.remoteAddress ?? '');
        if (!command && !sameOrigin(req))
          return send(res, 403, { error: 'Only the studio or a command on this computer can ask.' });
        let answer = await ask();
        if (answer && new URL(req.url, 'http://studio').searchParams.has('click'))
          answer = (await click(answer, stop => res.once('close', stop))) ?? { ...answer, here: {} };
        const pointedAt = answer?.here?.pointedAt;
        if (pointedAt) pointedAt.written = await Promise.all(pointedAt.written.map(inFile));
        send(res, 200, answer && { used: answer.used, visible: answer.visible, here: answer.here });
      });

      // Where this server is, for the command to find.
      const file = runningFile(root, process.pid);
      const remove = () => fs.rmSync(file, { force: true });
      server.httpServer?.once('listening', () => {
        const { port } = server.httpServer.address();
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify({ port, https: Boolean(server.config.server.https) }));
      });
      server.httpServer?.once('close', remove);
      process.once('exit', remove);
    },
  };
}
