---
name: use-media
description: Keep large media (video, recordings, big images, exports) out of Git by putting it in a hosted-media/ folder, when Media is enabled.
---

Read the module's [README](../../README.md).

1. Put any file too large for Git (over `assetLimitKB`) or likely to change often, such as video, recordings, generated social media or exports, in a folder named `hosted-media/` beside the work that uses it. Reference it by its usual relative path.
2. Without a running dev server (cloud jobs, scripts), run `pnpm media push` after adding or changing hosted files. The dev server does this on its own.
3. Commit the folder's `hosted-media/media.json`. Never force-add a hosted file to Git.
4. Check with `pnpm media`: every file should read `uploaded`. `pnpm check` fails otherwise. If a push or pull is refused, `pnpm media access` shows what this machine's GitHub access allows.
5. To delete a hosted file, delete it and commit its manifest; the weekly cleanup deletes the stored copy once nothing reaches it. Run `pnpm media purge <file>` only when the person asks for a file to be gone everywhere now (shared by mistake), and only with `--yes` once they've confirmed: older commits then show it as missing.

## Releasing to a public site

For songs, films or anything heavy the studio's own site plays, run `pnpm media stream <path>` and commit the `media.json`: the site reads them from the bucket and builds don't carry them. See the README's Streamed files.

A file another public site serves goes on the public shelf, not the studio's private bucket: `pnpm media release <path>` (an Admin, signed in to Cloudflare). It records each file's permanent public address as `released` in its `media.json`; commit that. See the README's Public shelf.
