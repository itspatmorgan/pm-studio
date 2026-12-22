import { FunctionError, type StudioFunction } from './define.ts';
import { passHeader } from './pass.ts';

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
    headers: { 'Content-Type': 'application/json', ...passHeader(prototype) },
    body: JSON.stringify(input),
  });
  const answer = await response.json().catch(() => null);
  // A site served without the functions' Worker (site/worker.ts).
  if (!answer && !import.meta.env.DEV) throw new FunctionError('This only works in a local studio.', 501);
  if (!response.ok || !answer) throw new FunctionError(answer?.error ?? `${name} didn’t answer.`, response.status);
  return answer;
}

const addressOf = (prototype: { studioId: string }, path: string) =>
  `${import.meta.env.BASE_URL}__functions/${prototype.studioId}/${path}`;

/** Whose pass this browser has, and the calls it has left for each function. Null without one that works. */
export async function passStatus(prototype: { studioId: string }): Promise<{ name: string; left: Record<string, number> } | null> {
  const headers = passHeader(prototype);
  if (import.meta.env.DEV || !Object.keys(headers).length) return null;
  const answer = await fetch(addressOf(prototype, 'pass'), { headers }).then(
    response => (response.ok ? response.json() : null),
    () => null,
  );
  return answer?.pass ?? null;
}

/** The text files in a folder functions share on the published site, newest first. None in a local studio. */
export async function sharedFiles(prototype: { studioId: string }, folder: string): Promise<{ path: string; content: string }[]> {
  if (import.meta.env.DEV) return [];
  const answer = await fetch(addressOf(prototype, `shared/${folder}`)).then(
    response => (response.ok ? response.json() : null),
    () => null,
  );
  return answer?.files ?? [];
}

/** The address of a file functions share, such as a picture. */
export const sharedFileUrl = (prototype: { studioId: string }, file: string) => addressOf(prototype, `shared/${file}`);
