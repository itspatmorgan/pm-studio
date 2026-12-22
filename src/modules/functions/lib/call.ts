import { FunctionError, type StudioFunction } from './define.ts';

// biome-ignore lint/suspicious/noExplicitAny: any function's types, read back below.
type AnyFunction = StudioFunction<any, any, any>;
type InputOf<F extends AnyFunction> = ReturnType<F['input']>;
type OutputOf<F extends AnyFunction> = Awaited<ReturnType<F['run']>>;

/** Calls one of a prototype's functions from a view. `prototype` is its meta.json, whose permanent ID is the function's
 *  address, so renaming or moving the prototype breaks nothing. Give the function's type for a typed answer:
 *  `import type tile from './_functions/tile'`, then `callFunction<typeof tile>(meta, 'tile', input)`.
 *  Throws a FunctionError with a sentence to show. */
export async function callFunction<F extends AnyFunction>(
  prototype: { studioId: string },
  name: string,
  input: InputOf<F>,
): Promise<OutputOf<F>> {
  const response = await fetch(`${import.meta.env.BASE_URL}__functions/${prototype.studioId}/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const answer = await response.json().catch(() => null);
  // A site served without the functions' Worker (site/worker.ts).
  if (!answer && !import.meta.env.DEV) throw new FunctionError('This only works in a local studio.', 501);
  if (!response.ok || !answer) throw new FunctionError(answer?.error ?? `${name} didn’t answer.`, response.status);
  return answer;
}

/** The text files functions on the live site saved in one of a prototype's folders, newest first. For a local studio only,
 *  signed in to the Cloudflare account the site is in (`pnpm exec wrangler login`). */
export async function savedOnline(prototype: { studioId: string }, folder: string): Promise<{ path: string; content: string }[]> {
  if (!import.meta.env.DEV) throw new FunctionError('This only works in a local studio.', 501);
  const response = await fetch(`${import.meta.env.BASE_URL}__functions/${prototype.studioId}/saved/${folder}`);
  const answer = await response.json().catch(() => null);
  if (!response.ok || !answer) throw new FunctionError(answer?.error ?? 'The live site couldn’t be read.', response.status);
  return answer.files;
}
