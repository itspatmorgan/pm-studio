---
name: use-cutting-room
description: Make heavy experiments (generated or recorded audio, video, images, test renders) in a folder beside the studio, compare them, and bring in only what's chosen, when Cutting room is enabled.
---

Read the module's [README](../../README.md) for which home a file belongs in.

1. Run `pnpm cutting-room` to see what's been tried, and read the README of any experiment like this one.
2. `pnpm cutting-room <project> "<what you're trying>"` prints a folder: work there. Don't use the studio, its caches, or a session's own temporary folder for work the person may want again. A video's cuts go there by themselves (Videos).
3. Copy originals in. Never move or edit the person's own.
4. Keep model outputs as they came, apart from what you make of them, named so a person can tell them apart. Fill in the README as you go: the tools, prompts and cost, and what was learned.
5. Run scripts from the studio's root, by their path, so they can use its packages through `createRequire(process.cwd() + '/package.json')` and its keys with `node --env-file=.env.local <script>`. Never copy a key into the cutting room.
6. Show the person the versions with `pnpm cutting-room view <experiment> --open`, and say which you'd choose and why. The choice is theirs.
7. Make the size and format the page needs, then `pnpm cutting-room promote <file> --to <prototype>`. Every version they'll browse in the studio is promoted too. For UADS, promote to its `hosted-media/` folder by path and run `pnpm shelf`.
8. Leave the rest. Delete an experiment only when the person asks for that one.

In the cloud, promote what's worth hearing or seeing before you finish: the computer goes, and the cutting room with it.

If `pnpm check` warns of something heavy left in the studio, look at what it is. Move your own experiment with `--from`; ask before moving anything else.
