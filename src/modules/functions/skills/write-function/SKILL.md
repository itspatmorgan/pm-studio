---
name: write-function
description: Add or change server code for a prototype, such as calling a model with a secret key, when Functions is enabled.
---

Read this module's [README](../../README.md) for the contract.

1. Keep in the browser whatever can run there. Write a function only for a secret, or a service the browser can't call.
2. Write `_functions/<name>.ts` at the prototype's top with `defineFunction`. Name it for what it does (`tile`), not the
   service. Put code that functions share in a helper, such as `_functions/_gemini.ts`.
3. Check every field in `input`, with limits on text length. Throw a `FunctionError` with a sentence the person using the
   prototype can act on.
4. Name each secret in `secrets`. Ask the person to add the key to `.env.local` themselves; never ask for it in chat, print
   it, or write it in a file Git tracks. Send keys in headers, not addresses.
5. To keep what it makes, list the folders in `saves` and write with `save`: text in a helper folder, such as `_houses/`, and
   pictures in `hosted-media/`. Keep anything that cost money to make. Write the file that lists an item last.
6. Set `published: false` unless the person asks for visitors to use it. For anyone, set `perVisitor` and `perDay`. For
   something that costs money, use `perPass`, so only people the person invites can call it, and call `spend` before each paid
   request. Say what one pass and a full month could cost. List a folder in `shares` only if everyone may read it.
7. Call it from the view with `callFunction<typeof fn>(meta, '<name>', input)`, importing only the function's type. Show the
   error's message, and what is happening while it runs.
8. Run `pnpm check`, then call it once in the running studio. A call to a paid service costs money: say what you'll run, and
   keep it to one.
