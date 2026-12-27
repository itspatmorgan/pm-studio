# Media

Keeps large media (video, recordings, big images, exports) in a private bucket instead of Git. A file stays at its usual path, so code imports it and documents link to it as usual, but Git keeps only a small manifest. Access follows the repository: whoever can work on the repo sees its media, with no keys or sign-in of their own.

## Use

Put a file in a folder named `hosted-media/`, anywhere under `src/` or `public/`:

```
src/prototypes/patrick/onboarding/hosted-media/walkthrough.mp4    import clip from './hosted-media/walkthrough.mp4'
src/prototypes/patrick/brand/hosted-media/launch-reel.mp4
public/hosted-media/pattern-engine.mp4                              served at /hosted-media/pattern-engine.mp4
```

- **While `pnpm dev` runs**, a file saved into a `hosted-media/` folder is uploaded and recorded in that folder's `media.json`. Commit `media.json` and the folder's `.gitignore`, which Media writes so Git ignores the files themselves. Deleting a file while the dev server runs drops it from the manifest. It's gone from the project then; its stored copy goes once nothing can reach it (Deleting, below).
- **`pnpm dev` and `pnpm build` pull** any hosted file missing here before anything imports it. A fresh clone, a cloud agent or CI needs no step. The build copies hosted files into `dist/` like any other asset, except streamed ones (below), so the published site never contacts the gateway.
- **Where the published site is built matters.** The build needs a credential the gateway accepts (Access, below). GitHub Actions has one; a host that builds from your repository on its own, such as Cloudflare Workers Builds, Netlify or Vercel, has none, so its build can't pull and fails on whatever uses hosted files. Build and deploy from GitHub Actions instead (with `id-token: write`, and `pnpm media pull` before `pnpm build`, which stops on a refusal where the build only warns).
- **`pnpm check`** fails while a hosted file isn't uploaded, so a commit can't leave other clones without it.
- **In the app**, a page that lists files shows how each hosted one stands: In the cloud, Uploading, or Not on this computer. Media answers the platform's `useFileStatus` (`app.tsx`) from its `status` route (`server.ts`), and the dev server tells the app when an upload or deletion changes a manifest, so the marks follow. Local only: the published site shows none.

| Command | What it does |
| --- | --- |
| `pnpm media` | Lists hosted files: uploaded, not uploaded, missing here, or changed here. |
| `pnpm media push` | Uploads what the manifests don't have yet (what the dev server does on its own). Use it in cloud jobs without a dev server. |
| `pnpm media pull` | Downloads what's missing here, except streamed files. `--all` downloads those too. |
| `pnpm media access` | Shows what this machine's GitHub access allows at the gateway. |
| `pnpm media prune` | Shows what's in the bucket, what's still used, and what nothing reaches any more. `--apply` deletes that, as the weekly cleanup does. Admins only. |
| `pnpm media purge <file> --yes` | Deletes one hosted file everywhere now: here, from its manifest and from the bucket. For something shared by mistake. Admins only. |
| `pnpm media release <path>` | Copies the hosted files at or under a path to the public shelf and records each one's address in its `media.json` (Public shelf, below). Needs this machine's Cloudflare sign-in. |
| `pnpm media stream <path>` | Marks the hosted files at or under a path to be read from the bucket as they play, so builds don't carry them (Streamed files, below). `--off` undoes it. |
| `pnpm media setup` | Creates the bucket if it's missing and deploys the gateway from `config.json`, then records the gateway's address there. |

Files are stored by SHA-256 hash, so the same file is stored once, and a move or rename changes only the manifest. A gateway request holds up to 100 MB, Cloudflare's request limit, so keep each file under that.

## Public shelf

The studio's bucket is a workspace: private, holding drafts and rejected versions, and cleaned weekly. A file another public site serves goes on the **shelf** instead (`shelf` in `config.json`): a second bucket anyone reads at its own domain, which never deletes. Each file is named by its SHA-256 hash and extension (`https://media.example/<sha256>.webp`) and served with `cache-control: immutable`, so an address always means the same bytes. Cloudflare answers range requests from a bucket itself, so videos play in Safari with no worker.

`pnpm media release <path>` releases a file, or every hosted file under a folder: it uploads what the shelf doesn't have yet and writes the address beside the file's entry in its folder's `media.json`:

```json
"street/tile-1500.jpg": { "sha256": "…", "size": 151001, "released": "https://media.example/….jpg" }
```

A site that installs the folder's package (a design system, say) reads the address there. Saving the file again changes its hash and drops `released` until it's released again; the old address keeps serving the old file. Releasing is an Admin's act: it uses this machine's Cloudflare sign-in (`pnpm exec wrangler login`), not the gateway. The shelf is made in Cloudflare: a bucket (`wrangler r2 bucket create`) and its custom domain (`wrangler r2 bucket domain add`), or both left `""` for none.

## Streamed files

`pnpm media stream <path>` marks a hosted file, or every one under a folder, `"streamed": true` in its `media.json`. The published site then reads it from the private bucket as it plays, instead of carrying a copy. Use it for songs, films and anything else that adds up as a project grows. `--off` carries it again.

- **Code imports it as usual.** The import gives `/hosted/<sha256>.<ext>`, on the site's own address. A file in `public/` can't be streamed, since nothing imports it.
- **A build doesn't download it** or put it in `dist/`, so builds stay the same size however many there are. Cloudflare's 25 MB limit for one file of a site doesn't apply; the gateway's 100 MB does.
- **Only what the site uses can be reached.** The build writes `hosted.json`, the streamed files its pages import, and `site/worker.js` answers for nothing else in the bucket. Those files are as public as any on the site. To take one down, stop importing it and deploy; browsers may keep a copy for a day.
- **On a computer without it**, the dev server and a preview of the build download it the first time it's played (`node/stream.ts`). `pnpm media pull --all` downloads them all.
- **The site needs the bucket.** Bind it as `HOSTED` in `wrangler.jsonc`, for the site and its previews, and add `/hosted/*` to `run_worker_first`. Another host needs something of its own that answers at `/hosted/`.

The shelf is for files *other* sites use, at an address that never changes. Streaming is for the studio's own.

## Video and sound on the published site

Safari plays video and sound only from a server that answers for part of a file, other browsers need one to skip ahead, and Cloudflare serves a Worker's static files whole. So
[site/worker.js](site/worker.js) answers for the published site's videos and sound, set in `wrangler.jsonc` (`main`, by way of `site-worker.js`, and `run_worker_first`). It runs for
`.mp4`, `.webm`, `.m4a` and `.mp3` addresses, and for streamed files under `/hosted/`, only; every other file is served as before. Another host that answers for parts itself needs none of this.

## Deleting

Deleting a hosted file means it's gone: from the project at once, and from the bucket once nothing can reach it, the way Git clears objects nothing points to ([node/cleanup.ts](node/cleanup.ts)). One stored copy can back several folders, branches and commits, so a copy is kept while any of these lists it:

- a `media.json` at the tip of any branch (an open pull request's preview builds from its branch);
- a `media.json` in a commit from the last `keepDays` days, or the commit before one, so a revert or an older preview still renders for that long after a file stopped being used;
- a `media.json` in the working copy, committed or not.

A copy younger than `keepDays` is always kept, so nothing uploaded mid-change goes. The weekly workflow `.github/workflows/media-cleanup.yml` deletes the rest (`pnpm media prune --apply`); `pnpm media prune` alone shows what it would. For something that must go now, such as a file shared by mistake, an Admin runs `pnpm media purge <file> --yes`: older commits that list it then show it as missing.

## Cached pictures

Media also keeps pictures the studio can always draw again, such as captured covers (the Prototypes README, Covers), so each is taken once for everyone and the published site shows it ([node/cache.ts](node/cache.ts), `covers` in [build.ts](build.ts)). They sit under `cache/` in the bucket, named by a key the studio works out from what each is drawn from, so they need no manifest in Git. The build fetches the ones the cards want; a picture taken by the dev server or `pnpm studio covers` is saved (with push access), and so is one a deploy takes just before it goes live, for a card that had none (`.github/workflows/deploy.yml`). Cleanup keeps one while the default branch's cards want its key (`pnpm studio covers --keys`), or while it's younger than `keepDays`, and `pnpm media prune` reports them on their own lines. A card whose picture went draws its page live until one is taken again.

## Access

The gateway ([gateway/worker.js](gateway/worker.js)) holds the bucket. The published site's worker also reads from it, for streamed files its pages use and nothing else. Studio sends it a credential this machine already has, in this order: a GitHub Actions OIDC token in CI, `GITHUB_TOKEN` or `GH_TOKEN` (Codespaces, cloud agents), `gh auth token`, then git's credential helper for github.com.

- A GitHub token is checked with GitHub (`GET /repos/<repo>`, reused for 5 minutes by the token's hash). Uploading needs push access. Reading needs read access on a private repository and **push access on a public one**, since everyone can read a public repository.
- A GitHub Actions OIDC token reads when its `repository` is the studio's and its audience is the gateway. The `scope` job in `.github/workflows/checks.yml` asks for one (`id-token: write`). A fork's pull request gets none, so it can't read the media.
- Deleting and listing the bucket are narrower: an Admin of the repository (`pnpm media prune`, `purge`), or a GitHub Actions OIDC token from `.github/workflows/media-cleanup.yml` run from the default branch (`branch`), so a branch can't change what it deletes.
- Cached pictures follow the same rules: reading them needs read access, keeping one needs push access, and listing and deleting them are cleanup's. One more may keep them (never files): a GitHub Actions OIDC token from `.github/workflows/deploy.yml` run from the default branch, so pictures the deploy takes of what was missing reach everyone.
- A GitHub Actions OIDC token works for only a few minutes, less than taking many pictures does, so each request asks `authorization` ([node/media.ts](node/media.ts)) for its credential, which gets a new one before the last runs out. Never hold one across a long job.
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
| `branch` | The repository's default branch. Only the cleanup workflow run from it may delete from the bucket. |
| `shelf` | The public shelf: `bucket`, its R2 bucket, and `url`, the https:// address it's served at with no path. Both `""` for none. |
| `keepDays` | How long a stored copy outlives the last commit that uses it, and the least age at which an unused one is deleted. |

## Setup

Done once by whoever turns the module on. Viewers never do this.

1. Enable R2 in the Cloudflare dashboard (it asks for a payment method even on the free tier).
2. Fill in `repo`, `bucket`, `worker` and `visibility` in `config.json`.
3. Run `pnpm media setup`. Wrangler signs you in to Cloudflare the first time, then it creates the bucket (with no public address), deploys the gateway and writes its address into `config.json`. Run it again after changing the gateway or a setting.
4. Check with `pnpm media access`.

## With other modules

Media knows no other module, and none imports it. What it offers any module is a contract, all of it through the platform:

- **The folder.** A file a module writes into a `hosted-media/` folder is hosted while Media is on. The folder name is the whole interface. An image added to a canvas in the app goes to its prototype's `hosted-media/` once the gateway is set up (`keeps.takesFiles` in `build.ts`), and to `images/` in Git before that.
- **How a file stands.** `useFileStatus` (`#studio/data`) answers for hosted files: In the cloud, Uploading, Not on this computer. With Media off it answers nothing, and a page shows no marks.
- **Files before the build.** `prepare` pulls hosted files before any module's `build.ts` runs, so a module's check can require a file that lives in a `hosted-media/` folder.
- **Staying on while used.** `uses.ts` refuses turning Media off or removing it while any manifest lists files.

A module that offers more with Media on declares it in its own `module.ts` (`worksWith: { media: '…' }`), checks `isEnabled('media')` in the app or a route, or `moduleEnabled('media')` elsewhere in Node, and works without it. `pnpm check` holds the declaration and the code to each other.

## Turning it off

Hosted files live only in the bucket, so with Media off a clone without them couldn't build what uses them. `uses.ts` keeps Media on while any `hosted-media/` manifest lists files: Settings and `pnpm studio disable media` or `remove media` refuse and say what to do (pull them, move them out of their `hosted-media/` folders, and update what links to them).

## In this studio

- **Deploys** run in `.github/workflows/deploy.yml`, not Cloudflare's Workers Builds: main to studio.itspatmorgan.com, and each pull request from this repository to a preview, with the `CLOUDFLARE_API_TOKEN` secret.
- **Visuals exports** saved to the cloud (Save to cloud) go to its `hosted-media/exports/`, so they reach every clone and outlast a cloud job; Visuals' Exports page shows each file's cloud state from Media.

## Files

- `module.ts` declares the module. It has no page.
- `build.ts` pulls hosted files before the manifest is built for `pnpm dev` and `pnpm build` (`prepare`), so other modules' checks find them.
- `vite.ts` uploads on save while the dev server runs, one file at a time, tells the app when a manifest changes, turns the import of a streamed file into its address, and leaves manifests and `.gitignore` files out of `dist/`. Loaded through the module Vite seam in `vite.config.ts`.
- `app.tsx` and `server.ts` give the app each hosted file's state (`useFileStatus`, the `status` route).
- `node/media.ts` holds settings, manifests, hashing, credentials, push and pull. Each upload or deletion changes only its own entry in `media.json` as it stands on disk, under a short lock (`updateManifest`), so `pnpm media push` can run beside the dev server. `node/cli.ts` is `pnpm media`; `node/setup.ts` is its `setup`.
- `node/stream.ts` marks streamed files and plays them on this computer. `stream.test.ts` covers it.
- `node/cache.ts` fetches and keeps cached pictures for the platform's covers (`build.ts`, `covers`).
- `node/cleanup.ts` keeps the bucket clean: what's still reachable, `prune` and `purge`. `cleanup.test.ts` covers what it keeps.
- `site/worker.js` plays videos, sound and streamed files on the published site (above). `site/worker.test.js` covers it.
- `media.test.ts` and `gateway/worker.test.js` cover the round trip and the gateway's access rules.
- `check.ts` adds unuploaded files and incomplete settings to `pnpm check`.
- `uses.ts` keeps Media from being turned off or removed while files are hosted.
- `gateway/worker.js` is the Cloudflare Worker. Setup writes its Wrangler configuration from `config.json`, so the module carries no studio's own names.

## Toward Design Studio

Everything specific to one studio is in `config.json`; the rest is general. To propose it upstream: ship `config.json` with `gateway: ""` and placeholder names that the create flow or `setup` asks for, propose the `vite.ts`, `prepare`, `uses.ts` and `useFileStatus` extension points and `moduleEnabled` on `#studio/server`. Not built yet: a hosted mark in the file tree (the platform's file tree doesn't read `useFileStatus` yet), and moving existing media in (`adopt`). The cleanup workflow is this studio's; upstream, `pnpm studio` would write it when Media is turned on.
