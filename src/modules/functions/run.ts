import { FunctionError, type StudioFunction } from './lib/define.ts';

export type FunctionAnswer = { status: number; body: object };

const PART = /^[a-z0-9_][a-z0-9_.-]*$/i;

/** Whether a function that names these folders may save this file: directly or deeper inside one, with no way out. */
export const maySave = (folders: readonly string[], file: string) =>
  file.split('/').every(part => PART.test(part)) && folders.some(folder => file.startsWith(`${folder}/`));

/** Runs one function for one request, and answers with a status and a JSON body. It knows nothing of where it runs: the
 *  dev server (vite.ts) hands it the request's JSON and a way to look up a secret, as a Worker would. */
export async function runFunction(
  fn: StudioFunction,
  call: {
    name: string;
    body: unknown;
    secret(name: string): string | undefined;
    /** Writes a file at a path inside the prototype, which is already checked. */
    write(file: string, content: string | Uint8Array): Promise<void>;
    /** Notes money about to be spent, or throws when there's no more to spend. */
    spend(cents: number): Promise<void>;
    /** Told about an error whose message isn't sent to the browser. */
    report(error: unknown): void;
  },
): Promise<FunctionAnswer> {
  try {
    const input = fn.input(call.body);
    const secrets: Record<string, string> = {};
    for (const name of fn.secrets) {
      const value = call.secret(name);
      if (!value) throw new FunctionError(`Add ${name} to .env.local to use this.`, 503);
      secrets[name] = value;
    }
    const save = async (file: string, content: string | Uint8Array) => {
      if (!maySave(fn.saves, file)) throw new Error(`${call.name} can't save ${file}: name its folder in saves.`);
      await call.write(file, content);
    };
    return { status: 200, body: await fn.run({ input, secrets, save, spend: call.spend }) };
  } catch (error) {
    if (error instanceof FunctionError) return { status: error.status, body: { error: error.message } };
    call.report(error);
    return { status: 500, body: { error: `${call.name} failed. The dev server’s log says why.` } };
  }
}
