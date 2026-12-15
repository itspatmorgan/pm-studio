# Functions

Server code for prototypes: work a browser can't do, such as calling a model with a secret key. A prototype keeps its
functions in its own `_functions/` folder, so they move, duplicate and archive with it.

```ts
// _functions/greet.ts
import { defineFunction, FunctionError } from '@module/functions';

export default defineFunction({
  secrets: ['GREETER_KEY'],
  saves: [],
  input(body: unknown) {
    const name = (body as { name?: unknown } | null)?.name;
    if (typeof name !== 'string') throw new FunctionError('Say who to greet.');
    return { name };
  },
  run: async ({ input, secrets }) => ({ greeting: await greet(input.name, secrets.GREETER_KEY) }),
});
```

```ts
// A view
import { callFunction } from '@module/functions';
import type greet from './_functions/greet';
import meta from './meta.json';

const { greeting } = await callFunction<typeof greet>(meta, 'greet', { name: 'Ana' });
```

## Contract

- **One function per file**, `_functions/<name>.ts` at the prototype's top, named in lowercase with dashes. A file whose
  name starts with `_` is a helper and can't be called.
- **The address is permanent**: `POST /__functions/<prototype ID>/<name>`, from the `studioId` in `meta.json`.
  `callFunction` builds it, so renaming or moving a prototype breaks nothing.
- **Web standards only.** A function follows the prototype import rules, so Node built-ins such as `node:fs` and
  packages are refused. It uses `fetch` and its own files. This keeps it able to run in a Worker later.
- **Secrets are named.** A function gets the ones in `secrets` and no others, from the environment or `.env.local` at the
  repository's root, which Git ignores. They are read on each call, so a new key needs no restart.
- **Saving is limited to named folders.** `save(file, content)` keeps a file in the prototype, only inside a folder listed
  in `saves`, whole or not at all. The view reads saved files with `import.meta.glob`, so they reach the published site
  too. Keep text in a helper folder such as `_houses/`, for Git, and pictures or video in `hosted-media/`, which Media
  uploads while it's on. Functions doesn't need Media: the folder is the whole agreement between them.
- **Input is checked.** `input` takes whatever was sent and returns it typed, or throws a `FunctionError`.
- **Errors.** A `FunctionError`'s sentence reaches the view, so write it for the person using the prototype. Any other
  error is logged by the dev server and answered without its message.
- **Its code never reaches the browser.** A view imports only a function's type (`import type`). Importing the function
  itself fails in the dev server and the build.
- **Only the studio calls it.** The dev server refuses requests from other sites, so one can't spend your keys. A request
  holds up to 20 MB.

Make each function do one specific thing ("paint a tile"), rather than pass any request on to a service.

Module routes (`server.ts`) are for something else: a module editing the studio's files while it runs locally.

## Published studios

The published site is static and has no functions yet. There, `callFunction` throws a `FunctionError` saying so, which the
view shows like any other. Publishing needs, in one change: a Worker in front of the site that runs `run.ts`, secrets set
on Cloudflare, and for each published function an explicit opt-in with limits per visitor and per day, since anyone with
the link could spend the key. `save` needs somewhere else to write there: what visitors make belongs in storage of its
own, not in the repository or Media's bucket, which only the team can reach.

## Files

| File | What it does |
| --- | --- |
| `lib/` | `@module/functions`: `defineFunction`, `FunctionError` and `callFunction`. `off.ts` is used while the module is off. |
| `run.ts` | Runs one function for one request. It knows nothing of the dev server. |
| `files.ts` | Finds functions, and says what's wrong with misplaced or misnamed ones. |
| `vite.ts` | Serves functions in the dev server, and keeps their code out of the browser. |
| `check.ts` | Adds `files.ts`'s problems to `pnpm check`. |
