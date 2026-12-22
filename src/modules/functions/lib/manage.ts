// What a local studio can see and do on the live site: read what functions saved there, take it down, and hand out passes.
// It goes through the dev server, with this machine's Cloudflare sign-in (`pnpm exec wrangler login`).
import { FunctionError } from './define.ts';

type Prototype = { studioId: string };
export type SavedFile = { path: string; content: string };
export type Pass = { token: string; name: string; uses: number; isOff: boolean; madeAt: number; calls: Record<string, number> };

async function ask<Answer>(prototype: Prototype, path: string, body?: object): Promise<Answer> {
  if (!import.meta.env.DEV) throw new FunctionError('This only works in a local studio.', 501);
  const response = await fetch(`${import.meta.env.BASE_URL}__functions/${prototype.studioId}/live/${path}`, {
    method: body ? 'POST' : 'GET',
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const answer = await response.json().catch(() => null);
  if (!response.ok || !answer) throw new FunctionError(answer?.error ?? 'The live site couldn’t be reached.', response.status);
  return answer;
}

/** The text files functions on the live site saved in one of a prototype's folders, newest first. */
export const savedOnline = (prototype: Prototype, folder: string) =>
  ask<{ files: SavedFile[] }>(prototype, `saved/${folder}`).then(answer => answer.files);

/** Deletes files functions saved on the live site, for good. */
export const removeOnline = (prototype: Prototype, files: string[]) => ask<object>(prototype, 'remove', { files });

/** Every pass for a prototype, newest first, what was spent this month, and the live site's address. */
export const passes = (prototype: Prototype) => ask<{ passes: Pass[]; cents: number; site: string }>(prototype, 'passes');
export const makePass = (prototype: Prototype, name: string, uses: number) =>
  ask<{ token: string }>(prototype, 'make-pass', { name, uses });
export const switchPass = (prototype: Prototype, token: string, isOff: boolean) =>
  ask<object>(prototype, 'switch-pass', { token, isOff });
