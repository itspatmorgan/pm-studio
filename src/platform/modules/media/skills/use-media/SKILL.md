---
name: use-media
description: Keep large media (video, recordings, big images, exports) out of Git by putting it in a hosted-media/ folder, when Media is enabled.
---

# Use Media

Read the module README ([src/platform/modules/media/README.md](../../README.md)).

1. Put any file too large for Git (over `assetLimitKB`), or likely to change often, such as video, recordings or exports, in a folder named `hosted-media/` beside the work that uses it. Reference it by its usual relative path.
2. Without a running dev server (cloud jobs, scripts), run `pnpm media push` after adding or changing hosted files. The dev server does this on its own.
   Never put code there, such as the script that made a picture or cut a sound: keep it in Git, in a `_` folder of the prototype, such as `_making/`. `pnpm check` fails on it.
   Put what a file was made from, such as footage, in `hosted-media/sources/`: it's kept for everyone and downloaded only with `pnpm media pull <path>`.
3. Commit the folder's `media.json` and `.gitignore`. Never force-add a hosted file to Git.
4. Check with `pnpm media`: every file should read `uploaded`, `on request` for one in `sources/` that nobody has needed here, or `only here` or `elsewhere` for one only an earlier version uses. Never delete an `only here` file: it's the only copy. Run `pnpm media drafts --apply` only once the person has seen its list and said yes. If a push or pull is refused, `pnpm media setup --check` says what's wrong.
5. To see what a prototype keeps, what uses each file and what nothing uses, send the person to its Media page, under Overview in a running studio.
6. To delete a hosted file, delete it and commit its manifest; the weekly cleanup deletes the stored copy once nothing reaches it. Run `pnpm media purge <file>` only when the person asks for a file to be gone everywhere now, and only with `--yes` once they've confirmed: older commits then show it as missing.
7. Import video and sound (`import clip from './hosted-media/clip.mp4'`), so a published site plays them from storage. A `<video>` drawn into a canvas, or sound passed through Web Audio, also needs `crossOrigin="anonymous"`, or it fails only once published. Anyone with a published video's address can play it, even when the site needs a sign-in: say so before publishing one that looks private ([src/platform/modules/media/README.md#publishing](../../README.md#publishing)).
