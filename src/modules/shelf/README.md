# Public shelf

The studio's media is private, and itspatmorgan.com installs UADS from this repository, where hosted files aren't. So the
files UADS's parts show are released: copied to a public bucket, at an address that always serves the same bytes.

```sh
node src/modules/shelf/node/release.ts src/systems/uads/assets
```

It needs a Cloudflare sign-in on this computer. Each file's address is recorded as `released` in its folder's `media.json`,
beside [Media](../../platform/modules/media/README.md)'s own entry, and the site reads it there. A file that changes loses its
address until it's released again. `config.json` names the bucket and its domain. Nothing is ever deleted from it.
