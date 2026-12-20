# Films

One folder per film. Each holds its takes (`<name>.take.ts`) and one edit for each shape (`wide/`, `square/`, `tall/`), a
[HyperFrames](https://github.com/heygen-com/hyperframes) project whose `index.html` is the whole edit. How to make one is in
[Film's README](../src/modules/film/README.md).

This folder is outside `src/` because filming writes thousands of frames, which the dev server would otherwise watch. They,
the footage and the renders stay out of Git, and can be deleted whenever you like: `make` makes them again. Finished films are
kept in Visuals.

The editing tools have their own package, so they add nothing to the studio's. Install them once:

```sh
cd films && pnpm install --ignore-workspace --ignore-scripts
```

| Film | What it shows | Kept in |
| --- | --- | --- |
| `first-reel/` | Rua dos Azulejos, then Design Studio | `src/visuals/films/first-reel/` |
