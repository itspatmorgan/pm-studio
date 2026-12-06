# Media

Keeps large media (video, recordings, big images, exports) in a private bucket instead of Git. A file stays at its usual path, so code imports it and documents link to it as usual, but Git keeps only a small manifest. Access follows the repository: whoever can work on the repo sees its media, with no keys or sign-in of their own.

## Use

Put a file in a folder named `hosted-media/`, anywhere under `src/` or `public/`:

```
src/prototypes/patrick/onboarding/hosted-media/walkthrough.mp4    import clip from './hosted-media/walkthrough.mp4'
src/visuals/brand/hosted-media/launch-reel.mp4
public/hosted-media/pattern-engine.mp4                              served at /hosted-media/pattern-engine.mp4
```

- **While `pnpm dev` runs**, a file saved into a `hosted-media/` folder is uploaded and recorded in that folder's `media.json`. Commit `media.json` and the folder's `.gitignore`, which Media writes so Git ignores the files themselves. Deleting a file while the dev server runs drops it from the manifest; its copy stays in the bucket, so older commits still render.
- **`pnpm dev` and `pnpm build` pull** any hosted file missing here before anything imports it. A fresh clone, a cloud agent or CI needs no step. The build copies hosted files into `dist/` like any other asset, so the published site never contacts the gateway.
- **Where the published site is built matters.** The build needs a credential the gateway accepts (Access, below). GitHub Actions has one; a host that builds from your repository on its own, such as Cloudflare Workers Builds, Netlify or Vercel, has none, so its build can't pull and fails on whatever uses hosted files. Build and deploy from GitHub Actions instead (with `id-token: write`, and `pnpm media pull` before `pnpm build`, which stops on a refusal where the build only warns).
- **`pnpm check`** fails while a hosted file isn't uploaded, so a commit can't leave other clones without it.
- **In the app**, a page that lists files shows how each hosted one stands: In the cloud, Uploading, or Not on this computer (Visuals' Exports page does). Media answers the platform's `useFileStatus` (`app.tsx`) from its `status` route (`server.ts`), and the dev server tells the app when an upload or deletion changes a manifest, so the marks follow. Local only: the published site shows none.

| Command | What it does |
| --- | --- |
| `pnpm media` | Lists hosted files: uploaded, not uploaded, missing here, or changed here. |
| `pnpm media push` | Uploads what the manifests don't have yet (what the dev server does on its own). Use it in cloud jobs without a dev server. |
| `pnpm media pull` | Downloads what's missing here. |
| `pnpm media access` | Shows what this machine's GitHub access allows at the gateway. |
| `pnpm media setup` | Creates the bucket if it's missing and deploys the gateway from `config.json`, then records the gateway's address there. |

Files are stored by SHA-256 hash, so the same file is stored once, and a move or rename changes only the manifest. A gateway request holds up to 100 MB, Cloudflare's request limit, so keep each file under that.

## Access

The gateway ([gateway/worker.js](gateway/worker.js)) is the only thing that holds the bucket. Studio sends it a credential this machine already has, in this order: a GitHub Actions OIDC token in CI, `GITHUB_TOKEN` or `GH_TOKEN` (Codespaces, cloud agents), `gh auth token`, then git's credential helper for github.com.

- A GitHub token is checked with GitHub (`GET /repos/<repo>`, reused for 5 minutes by the token's hash). Uploading needs push access. Reading needs read access on a private repository and **push access on a public one**, since everyone can read a public repository.
- A GitHub Actions OIDC token reads when its `repository` is the studio's and its audience is the gateway. The `scope` job in `.github/workflows/checks.yml` asks for one (`id-token: write`). A fork's pull request gets none, so it can't read the media.
- Anything else gets 401. With `VISIBILITY` set to `"public"` in `wrangler.jsonc`, anyone may read; uploading still needs push access.

## Settings

Every setting is declared in [config.json](config.json), and `pnpm check` validates it:

| Field | What it is |
| --- | --- |
| `gateway` | The gateway's address. `""` until `pnpm media setup` records it. |
| `repo` | The repository whose access is access to the media, as `owner/name`. |
| `bucket` | The R2 bucket's name. |
| `worker` | The gateway Worker's name on Cloudflare. |
| `visibility` | `"private"`: only the repository's people read. `"public"`: anyone with a file's address reads. Uploading always needs push access. |

## Setup

Done once by whoever turns the module on. Viewers never do this.

1. Enable R2 in the Cloudflare dashboard (it asks for a payment method even on the free tier).
2. Fill in `repo`, `bucket`, `worker` and `visibility` in `config.json`.
3. Run `pnpm media setup`. Wrangler signs you in to Cloudflare the first time, then it creates the bucket (with no public address), deploys the gateway and writes its address into `config.json`. Run it again after changing the gateway or a setting.
4. Check with `pnpm media access`.

## Turning it off

Hosted files live only in the bucket, so with Media off a clone without them couldn't build what uses them. `uses.ts` keeps Media on while any `hosted-media/` manifest lists files: Settings and `pnpm studio disable media` or `remove media` refuse and say what to do (pull them, move them out of their `hosted-media/` folders, and update what links to them).

## In this studio

- **Featured clips** live in `public/hosted-media/featured/`. Visuals' `record.ts` writes them where `featured.json` says, at full size and near-lossless quality, and a re-record changes only `media.json` in Git.
- **Deploys** run in `.github/workflows/deploy.yml`, not Cloudflare's Workers Builds: main to studio.itspatmorgan.com, and each pull request from this repository to a preview, with the `CLOUDFLARE_API_TOKEN` secret.
- **Visuals exports** saved to a project (Save to project) go to its `hosted-media/exports/`, so they reach every clone and outlast a cloud job; Visuals' Exports page shows each file's cloud state from Media.

## Files

- `module.ts` declares the module. It has no page.
- `build.ts` pulls hosted files before the manifest is built for `pnpm dev` and `pnpm build` (`prepare`), so other modules' checks, such as Visuals' Featured clips, find them.
- `vite.ts` uploads on save while the dev server runs, one file at a time (each upload rewrites its folder's manifest, so two at once would drop an entry), tells the app when a manifest changes, and leaves manifests and `.gitignore` files out of `dist/`. Loaded through the module Vite seam in `vite.config.ts`.
- `app.tsx` and `server.ts` give the app each hosted file's state (`useFileStatus`, the `status` route).
- `node/media.ts` holds settings, manifests, hashing, credentials, push and pull. `node/cli.ts` is `pnpm media`; `node/setup.ts` is its `setup`.
- `media.test.ts` and `gateway/worker.test.js` cover the round trip and the gateway's access rules.
- `check.ts` adds unuploaded files and incomplete settings to `pnpm check`.
- `uses.ts` keeps Media from being turned off or removed while files are hosted.
- `gateway/worker.js` is the Cloudflare Worker. Setup writes its Wrangler configuration from `config.json`, so the module carries no studio's own names.

## Toward Design Studio

Everything specific to one studio is in `config.json`; the rest is general. To propose it upstream: ship `config.json` with `gateway: ""` and placeholder names that the create flow or `setup` asks for, propose the `vite.ts`, `prepare`, `uses.ts` and `useFileStatus` extension points and `moduleEnabled` on `#studio/server`. Not built yet: a hosted mark in the file tree (the platform's file tree doesn't read `useFileStatus` yet), moving existing media in (`adopt`), and pruning the bucket.
