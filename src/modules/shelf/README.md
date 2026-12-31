# Public shelf

The studio's media is private, and itspatmorgan.com takes UADS and its pages from this repository, where hosted files aren't. So the
files UADS's parts and the site's pages show are released: copied to a public bucket, at an address that always serves the same bytes.

`config.json` names the bucket, its domain, and the folders whose hosted files are all released (`folders`). **Every hosted
file in those folders becomes public** once it's on `main`. Nothing is ever deleted from the shelf.
Exports saved from Visuals (`hosted-media/exports/`) and what files were made from (`hosted-media/sources/`) are the exceptions: they stay private, since drafts are among them. To show one on a page,
copy it into `hosted-media/` itself.

## Releasing a file

1. Put it in a `hosted-media/` folder in one of those folders, and upload it to [Media](../../platform/modules/media/README.md): `pnpm media push <file>`, or let the dev server.
2. Run `pnpm shelf`. It writes the file's address as `released` in `media.json`, beside Media's own entry. The address is the
   file's SHA-256 hash, so this needs no sign-in, and a cloud agent can do it. `pnpm check` fails until it's done, and again when a file changes.
3. Commit `media.json`. When the change reaches `main`, `.github/workflows/shelf.yml` copies the file to the shelf.
4. The site shows it once it installs that version of UADS. Point the site at a commit on `main` after that workflow passes:
   before then the address is written, but nothing is there.

`pnpm shelf --publish` does the workflow's part from a computer signed in to Cloudflare, to show a file before its change is merged.
