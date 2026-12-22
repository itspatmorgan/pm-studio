// What a function is: one file in a prototype's _functions/ folder, whose default export is defineFunction({ … }).
// Web standards only (fetch, Request, crypto), so the same code can run in the dev server and in a Worker.

export type FunctionContext<Input, Secret extends string> = {
  input: Input;
  /** The secrets the function names, and no others. */
  secrets: Record<Secret, string>;
  /** Keeps a file in the prototype, in one of the folders the function names in `saves`, replacing one already there. */
  save(file: string, content: string | Uint8Array<ArrayBuffer>): Promise<void>;
  /** Call it before anything that costs money, with the most it could cost. On the published site it throws once the
   *  month's cap would be passed. */
  spend(cents: number): Promise<void>;
};

/** Who on the published site can call a function, and which of the folders it saves in anyone there can read.
 *  - `perVisitor` and `perDay`: anyone, that many times a day (UTC) each and altogether.
 *  - `perPass`: only someone with a pass, that many times for each use the pass gives. A call that fails is given back. */
export type Published = ({ perVisitor: number; perDay: number } | { perPass: number }) & { shares: readonly string[] };

export type StudioFunction<Input = unknown, Output extends object = object, Secret extends string = string> = {
  /** The secrets it uses, by name. Locally they come from .env.local. An empty list for none. */
  secrets: readonly Secret[];
  /** The prototype's folders it may save files in, such as 'hosted-media/houses'. An empty list for none. */
  saves: readonly string[];
  /** Who on the published site can call it. `false` keeps it to a local studio. */
  published: false | Published;
  /** Checks the request's JSON and returns it typed, or throws a FunctionError saying what's wrong. */
  input(body: unknown): Input;
  /** Does the work, and returns the JSON to answer with. */
  run(context: FunctionContext<Input, Secret>): Output | Promise<Output>;
};

/** Declares a function (a file in _functions/, default export). Its input type comes from its `input` check. */
export const defineFunction = <Input, Output extends object, const Secret extends string>(
  fn: StudioFunction<Input, Output, Secret>,
) => fn;

/** An answer that isn't a success: a sentence the person using the prototype can act on, and its HTTP status. Any other
 *  error is answered without its message, which could hold something private. */
export class FunctionError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'FunctionError';
    this.status = status;
  }
}
