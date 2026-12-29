// Where a film's cuts and storyboards go: the cutting room while it's on, so they outlive a worktree, or beside the takes.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleEnabled } from '#studio/server';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

export function rendersOf(dir: string) {
  if (!moduleEnabled('cutting-room')) return path.join(dir, 'renders');
  // Its command, since a module can't import another that can be removed.
  const command = path.join(ROOT, 'src/modules/cutting-room/node/cli.ts');
  return execFileSync(process.execPath, [command, 'where', `films/${path.basename(dir)}/renders`], { cwd: ROOT, encoding: 'utf8' }).trim();
}
