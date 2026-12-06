# Media

Keeps large media (video, recordings, big images, exports) in a private bucket instead of Git. A file stays at its usual path, so code imports it and documents link to it as usual, but Git keeps only a small manifest. Access follows the repository: whoever can work on the repo sees its media, with no keys or sign-in of their own.

## Use

Put a file in a folder named `hosted-media/`, anywhere under `src/` or `public/`:

```
src/prototypes/patrick/onboarding/hosted-media/walkthrough.mp4    import clip from './hosted-media/walkthrough.mp4'
src/visuals/brand/hosted-media/launch-reel.mp4
public/hosted-media/pattern-engine.mp4                              served at /hosted-media/pattern-engine.mp4
```

- **While `pnpm dev` runs**, a file saved into a `hosted-media/` folder is uploaded and recorded in that folder's `media.json`. Commit `media.json`; Git ignores the files themselves (`.gitignore`). Deleting a file while the dev server runs drops it from the manifest; its copy stays in the bucket, so older commits still render.
- **`pnpm dev` and `pnpm build` pull** any hosted file missing here before anything imports it. A fresh clone, a cloud agent or CI needs no step. The build copies hosted files into `dist/` like any other asset, so the published site never contacts the gateway.
- **`pnpm check`** fails while a hosted file isn't uploaded, so a commit can't leave other clones without it.

| Command | What it does |
| --- | --- |
| `pnpm media` | Lists hosted files: uploaded, not uploaded, missing here, or changed here. |
| `pnpm media push` | Uploads what the manifests don't have yet (what the dev server does on its own). Use it in cloud jobs without a dev server. |
| `pnpm media pull` | Downloads what's missing here. |
| `pnpm media access` | Shows what this machine's GitHub access allows at the gateway. |

Files are stored by SHA-256 hash, so the same file is stored once, and a move or rename changes only the manifest. A gateway request holds up to 100 MB, Cloudflare's request limit, so keep each file under that.

## Access

The gateway ([gateway/worker.js](gateway/worker.js)) is the only thing that holds the bucket. Studio sends it a credential this machine already has, in this order: a GitHub Actions OIDC token in CI, `GITHUB_TOKEN` or `GH_TOKEN` (Codespaces, cloud agents), `gh auth token`, then git's credential helper for github.com.

- A GitHub token is checked with GitHub (`GET /repos/<repo>`, reused for 5 minutes by the token's hash). Uploading needs push access. Reading needs read access on a private repository and **push access on a public one**, since everyone can read a public repository.
- A GitHub Actions OIDC token reads when its `repository` is the studio's and its audience is the gateway. The `scope` job in `.github/workflows/checks.yml` asks for one (`id-token: write`). A fork's pull request gets none, so it can't read the media.
- Anything else gets 401. With `VISIBILITY` set to `"public"` in `wrangler.jsonc`, anyone may read; uploading still needs push access.

## Setup

Done once by whoever turns the module on. Viewers never do this.

1. `pnpm exec wrangler login`, and enable R2 in the Cloudflare dashboard (it asks for a payment method even on the free tier).
2. `pnpm exec wrangler r2 bucket create <bucket>`. Leave its public `r2.dev` address off.
3. Set the bucket, `REPO` and `VISIBILITY` in [gateway/wrangler.jsonc](gateway/wrangler.jsonc), then `pnpm exec wrangler deploy --config src/modules/media/gateway/wrangler.jsonc`.
4. Put the address it prints in [config.json](config.json) as `gateway`, and check with `pnpm media access`.

This studio's gateway is `https://pm-studio-media.itspatmorgan.workers.dev`, in front of the R2 bucket `pm-studio-media`.

## Files

- `module.ts` declares the module. It has no page.
- `vite.ts` pulls on dev and build start, and uploads on save while the dev server runs. Loaded through the module Vite seam in `vite.config.ts`.
- `node/media.ts` holds manifests, hashing, credentials, push and pull. `node/cli.ts` is `pnpm media`.
- `check.ts` adds unuploaded files to `pnpm check`.
- `gateway/` is the Cloudflare Worker and its deployment.

## Toward Design Studio

What stays general: the `hosted-media/` folder rule, per-folder manifests, hash keys, the gateway's three routes, and access by repository. What's pm-studio's own: the gateway address, bucket name and `REPO`. To package it upstream, add a `pnpm studio media setup` that runs the setup steps and writes those values, and propose the module Vite seam (`vite.ts`) as an extension point. Not built yet: a "hosted" mark in the file tree, moving existing media in (`adopt`), and pruning the bucket.
