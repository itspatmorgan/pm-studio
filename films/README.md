# Films

One folder per film: its takes (`<name>.take.ts`, filmed with [Film](../src/modules/film/README.md)) and its edits, one
[HyperFrames](https://github.com/heygen-com/hyperframes) project per shape. Footage and renders stay out of Git.

```sh
cd films
pnpm install --ignore-workspace --ignore-scripts
export DO_NOT_TRACK=1 HYPERFRAMES_NO_TELEMETRY=1
```

## First reel

Rua dos Azulejos and Design Studio, in `reel-wide/` and `reel-tall/`. From the repository's root, with a studio running:

```sh
node films/first-reel/rua.take.ts
node films/first-reel/studio.take.ts
node films/first-reel/rua-tall.take.ts --shape tall
node films/first-reel/studio-tall.take.ts --shape tall
```

Copy each cut to its edit as `assets/footage/<take>.mp4`, then, in `films/first-reel/`:

```sh
npx --no-install hyperframes check reel-wide
npx --no-install hyperframes render reel-wide -o renders/wide.mp4 -f 60 -q delivery --video-frame-format png
```

`index.html` in each edit is the whole edit: the shots with where they start in their footage, the captions, and the close.
After refilming a take, check each shot's `data-media-start` against the marks in its `track.json`.
