---
name: use-media
description: Keep large media (video, recordings, big images, exports) out of Git by putting it in a hosted-media/ folder, when Media is enabled.
---

Read the module's [README](../../README.md).

1. Put any file too large for Git (over `assetLimitKB`) or likely to change often, such as video, recordings, generated social media or exports, in a folder named `hosted-media/` beside the work that uses it. Reference it by its usual relative path.
2. Without a running dev server (cloud jobs, scripts), run `pnpm media push` after adding or changing hosted files. The dev server does this on its own.
3. Commit the folder's `hosted-media/media.json`. Never force-add a hosted file to Git.
4. Check with `pnpm media`: every file should read `uploaded`. `pnpm check` fails otherwise. If a push or pull is refused, `pnpm media access` shows what this machine's GitHub access allows.
