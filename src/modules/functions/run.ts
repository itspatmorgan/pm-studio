import { FunctionError, type StudioFunction } from './lib/define.ts';

export type FunctionAnswer = { status: number; body: object };

/** Runs one function for one request, and answers with a status and a JSON body. It knows nothing of where it runs: the
 *  dev server (vite.ts) hands it the request's JSON and a way to look up a secret, as a Worker would. */
export async function runFunction(
  fn: StudioFunction,
  call: {
    name: string;
    body: unknown;
    secret(name: string): string | undefined;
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
    return { status: 200, body: await fn.run({ input, secrets }) };
  } catch (error) {
    if (error instanceof FunctionError) return { status: error.status, body: { error: error.message } };
    call.report(error);
    return { status: 500, body: { error: `${call.name} failed. The dev server’s log says why.` } };
  }
}
