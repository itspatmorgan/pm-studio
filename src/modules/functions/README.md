# Functions

Server code for prototypes: work a browser can't do, such as calling a model with a secret key. A prototype keeps its
functions in its own `_functions/` folder, so they move, duplicate and archive with it.

```ts
// _functions/greet.ts
import { defineFunction, FunctionError } from '@module/functions';

export default defineFunction({
  secrets: ['GREETER_KEY'],
  saves: [],
  published: false,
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
  packages are refused. It uses `fetch` and its own files. This lets it run in the published site's Worker too.
- **Secrets are named.** A function gets the ones in `secrets` and no others, from the environment or `.env.local` at the
  repository's root, which Git ignores. They are read on each call, so a new key needs no restart.
- **Saving is limited to named folders.** `save(file, content)` keeps a file in the prototype, only inside a folder listed
  in `saves`, whole or not at all. The view reads saved files with `import.meta.glob`, so they reach the published site
  too. Keep text in a helper folder such as `_houses/`, for Git, and pictures or video in `hosted-media/`, which Media
  uploads while it's on. Functions doesn't need Media: the folder is the whole agreement between them.
- **Publishing is each function's own to say.** `published: false` keeps it to a local studio. `{ perVisitor, perDay, shares }`
  lets the published site's visitors call it, that many times a day (UTC) each and altogether. `{ perPass, shares }` lets
  only someone with a pass call it, that many times for each use their pass gives. `shares` lists which of its `saves`
  folders anyone on the published site can read; `[]` shares none.
- **Spending is said first.** Call `spend(cents)` before anything that costs money, with the most it could cost. It does
  nothing in a local studio. On the published site it throws once the month's cap would be passed.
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

The published site is static files, with a Worker in front of a few addresses. `site/worker.ts` answers there for functions
that are `published`; any other one answers that it only works in a local studio. Anyone with the link can call a published
function, so publish one that spends a key only with limits you would pay for.

- **Limits.** Counted in the database in one step, so calls sent at once can't slip past. A visitor is a hash of their
  address (for IPv6, their network) and a salt that is deleted the next day with the counts; addresses are never kept.
  People behind one address share a limit. Over it, `callFunction` throws a `FunctionError` with status 429. A call holds up
  to 64 KB, or 8 MB with a pass.
- **Passes.** A pass is a name, a number of uses and a secret token, made in a local studio (`makePass`) and given to someone
  in a link. The view hands the token to `keepPass`, which keeps it in that browser and sends it with every call;
  `passStatus` says whose it is and what's left. Calls are counted in one step, and one that fails is given back. Anyone with
  the link can use the pass, so keep its uses to what you'd pay for. `switchPass` turns one off.
- **The month's cap** is `FUNCTIONS_MONTHLY_CENTS` in `wrangler.jsonc`, for every function together (UTC). Without one, a
  function that spends can't run, which is how previews are set. Money noted for a call that then fails still counts.
- **What it saves** goes to a Cloudflare database (D1), up to 1.9 MB a file. It isn't in Git or Media. Views read a shared
  folder's text files with `sharedFiles`, and show a shared picture at `sharedFileUrl`. A file can be replaced only with the
  pass that saved it.
- **Looking after it.** In a local studio, `savedOnline` reads a folder, shared or not, `removeOnline` deletes files for good,
  and `passes` lists the passes and the month's spending. They use this machine's Cloudflare sign-in
  (`pnpm exec wrangler login`).
- **Processor time.** Cloudflare's free plan allows about 10 ms a request, not counting waiting. Passing a large picture on
  takes more, so measure a function that does before publishing it.
- **Secrets** a published function names are set on Cloudflare by the person who owns them (`wrangler secret put`).
- **Previews** of pull requests use the same database, marked as a preview's, so they never mix with the live site's.

`wrangler.jsonc` sets it up: `build` bundles the functions with Vite (`node/published.ts`), `main` sends `/__functions/` to
them, and `d1_databases` and `vars` name the database and the site, once for the live site and once under `previews`. To set
up a database: `pnpm exec wrangler d1 create <name>`, put its ID there, then
`pnpm exec wrangler d1 migrations apply FUNCTIONS --remote`. Run that last step again whenever `site/migrations/` gains a
file, before deploying: a deploy doesn't.

## Files

| File | What it does |
| --- | --- |
| `lib/` | `@module/functions`: declaring functions (`define.ts`), calling them (`call.ts`, `pass.ts`), and looking after the live site from a local studio (`manage.ts`). `off.ts` is used while the module is off. |
| `run.ts` | Runs one function for one request. It knows nothing of the dev server. |
| `files.ts` | Finds functions, and says what's wrong with misplaced or misnamed ones. |
| `site/` | Runs published functions on the published site, with its database's tables. |
| `node/` | Bundles functions for the site, and reaches its database from a local studio. |
| `vite.ts` | Serves functions, and `live/` for looking after the live site, in the dev server, and keeps their code out of the browser. |
| `check.ts` | Adds `files.ts`'s problems to `pnpm check`. |
