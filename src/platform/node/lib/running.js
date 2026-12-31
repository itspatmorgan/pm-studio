// The dev servers running this studio on this computer, each a small file named by its process, so a command can ask one
// something whatever port it's on.
import fs from 'node:fs';
import path from 'node:path';

const folder = root => path.join(root, 'node_modules/.cache/studio/running');
export const runningFile = (root, pid) => path.join(folder(root), `${pid}.json`);

const alive = pid => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
};

/** Where each one is, such as http://localhost:5173. One that stopped without tidying up is left out, and its file removed. */
export function runningStudios(root) {
  if (!fs.existsSync(folder(root))) return [];
  return fs.readdirSync(folder(root)).flatMap(name => {
    const file = path.join(folder(root), name);
    if (!alive(Number(path.parse(name).name))) {
      fs.rmSync(file, { force: true });
      return [];
    }
    const { port, https } = JSON.parse(fs.readFileSync(file, 'utf8'));
    return [`${https ? 'https' : 'http'}://localhost:${port}`];
  });
}
