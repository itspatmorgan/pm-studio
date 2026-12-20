# Films

One folder per film. Each holds its takes (`<name>.take.ts`) and one edit for each shape (`wide/`, `square/`, `tall/`), a
[HyperFrames](https://github.com/heygen-com/hyperframes) project whose `index.html` is the whole edit. How to make one is in
[Film's README](../src/modules/film/README.md).

This folder is outside `src/` so the dev server doesn't watch footage being written. Footage and renders stay out of Git and on
this computer, and `make` makes them again. `archive/`, also ignored, is where the masters of approved films go: a link to a
synced folder with room.

The editing tools have their own package, so they add nothing to the studio's. Install them once:

```sh
cd films && pnpm install --ignore-workspace --ignore-scripts
```

| Film | What it shows | Seen in |
| --- | --- | --- |
| `first-reel/` | Rua dos Azulejos, then Design Studio | `src/visuals/films/first-reel/` |
