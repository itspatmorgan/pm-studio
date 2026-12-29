# Cutting room

A folder beside the studio, on this computer and out of Git, where heavy experiments are made: generated audio and images,
raw recordings, test renders, and the iterations before one is chosen. Only the pieces chosen come into the studio.

## Where things live

| Home | What goes there | How to tell |
| --- | --- | --- |
| The person's own files (a cloud drive, say) | Originals: stems, raw recordings, source photos | It can't be made again |
| The cutting room | Experiments, and iterations nobody browses | We're still trying things |
| `hosted-media/` in a prototype ([Media](../../platform/modules/media/README.md)) | What a page uses, and every version people can browse in the studio | Someone will see it in the studio |
| Git | Code, writing, takes and edits, small images | It's the studio itself |

An experiment copies the originals it needs, and never holds the only one.

## The command

```sh
pnpm cutting-room                                           # what's in it, and what's heavy in the studio
pnpm cutting-room listening-room "generated instruments"    # a dated folder for an experiment, and its path
```

`--from <path>` moves a file or folder of the studio in, such as an experiment made in the wrong place. It refuses anything
Git holds. `--date 2026-01-31` is for work made on another day. A project is a prototype's name, or enough of it to be the only match; `--new`
allows another.

```
<studio>-cutting-room/
  <project>/
    2026-01-31-generated-instruments/
      README.md     what was tried, how it was made, what was kept
```

It sits beside the main checkout, so every worktree shares it. `STUDIO_CUTTING_ROOM` puts it somewhere else. It's on one
computer, with no copy. Nothing is ever deleted from it automatically.

A cloud agent's computer is temporary, and so is a cutting room made there: what's worth keeping goes in `hosted-media/`
before the agent finishes.

## The checks

`pnpm check` and `pnpm build` fail when Git holds, or would take, a video or a sound, whatever its size: Git keeps every version for good.

They warn about folders with 5 MB or more that neither Git nor hosted media holds, including ones Git ignores
and anything left in `node_modules/.cache` that isn't a tool's. That's only a warning, so nobody's build stops for it (`check.ts`, and
`node/room.ts`).

Films are left out while they're being made: Film writes footage and renders beside the takes in `films/`, which Git ignores. When a film
is done, its renders move here ([Film](../film/README.md#where-files-go)).
