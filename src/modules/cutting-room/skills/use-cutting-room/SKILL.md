---
name: use-cutting-room
description: Make heavy experiments (generated or recorded audio, video, images, test renders) in a folder beside the studio, and bring in only what's chosen, when Cutting room is enabled.
---

Read the module's [README](../../README.md) for which home a file belongs in.

1. Before making anything heavy, run `pnpm cutting-room` to see what's been tried, then
   `pnpm cutting-room <project> "<what you're trying>"`. It prints a folder: work there. Don't use the studio, its caches, or a session's own temporary folder for work the person may want again.
2. Copy originals in. Never move or edit the person's own.
3. Keep model outputs as they came, apart from what you make of them. Fill in the README as you go: the tools and prompts, the cost, what was kept and what was learned.
4. Run scripts from the studio's root, by their path, so they can use its packages through `createRequire` and its keys with `node --env-file=.env.local <script>`. Never copy a key into the cutting room.
5. When the person chooses a piece, **promote** it: copy it, at the size and format the page needs, into the prototype's `hosted-media/`. Every version they'll browse in the studio goes there too. If it's in UADS, for the site, run `pnpm shelf` as well. Say in the README what went where.
6. Leave the rest. Delete an experiment only when the person asks for that one.

If `pnpm check` warns of something heavy left in the studio, look at what it is. Move your own experiment with `--from`; ask before moving anything else.
