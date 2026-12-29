# Cutting room

A folder beside the studio, on this computer and out of Git, where heavy work is made: generated sound and images, raw
recordings, test renders, a film's cuts, and the versions nobody chose. Only the pieces chosen come into the studio.

The studio holds what people see. The cutting room holds how it was arrived at.

## Where things live

| Home | What goes there | How to tell | If it's lost |
| --- | --- | --- | --- |
| The person's own files (a cloud drive, say) | Originals: stems, raw recordings, source photos | It can't be made again | Gone for good, so it needs a copy |
| The cutting room | Experiments, and versions nobody browses | We're still trying things | A loss, not a disaster |
| `hosted-media/` in a prototype ([Media](../../platform/modules/media/README.md)) | What a page uses, and every version people browse in the studio | Someone will see it in the studio | Media has it |
| Git | Code, writing, takes and edits, small images | It's the studio itself | Git has it |

An experiment copies the originals it needs, and never holds the only one.

## From trying to showing

1. **Start.** `pnpm cutting-room listening-room "generated instruments"` makes a dated folder with a README, and prints its path.
2. **Make.** Work there, however roughly. The README says what was tried, how, and what was learned.
3. **Compare.** `pnpm cutting-room view generated-instruments --open` shows every sound, film and picture on one page. With "Keep my
   place" ticked, one version takes over from another at the same moment.
4. **Promote.** `pnpm cutting-room promote <file> --to listening-room --as cello.mp3` copies the chosen piece into the prototype's
   `hosted-media/`, uploads it, and writes in the experiment's README where it went.
5. **Leave the rest.** Nothing is ever deleted automatically.

`pnpm cutting-room` lists every experiment and its size, and what's heavy in the studio. `pnpm cutting-room --help` has every option.

A page needs a smaller copy than an experiment makes, so make that copy in the cutting room and promote it:

| | Keep in the experiment | Promote |
| --- | --- | --- |
| Sound | WAV, as it came | MP3 or M4A |
| Film | The full cut | H.264 MP4, no larger than it's shown |
| Picture | PNG, as it came | WebP, at twice the size it's shown at most |

Hosted media takes files up to 100 MB. Promoting refuses a larger one, warns about a kind browsers don't all play, and never replaces a different
file unless told to (`--replace`).

## How it's laid out

```
<studio>-cutting-room/
  <prototype>/
    2026-01-31-generated-instruments/     one experiment
      README.md
  films/<film>/renders/                   written by Film, while it's on
```

- **It's beside the main checkout,** so every worktree shares one, and removing a worktree loses nothing. `STUDIO_CUTTING_ROOM` puts it elsewhere, such as an external drive.
- **A project is a prototype's name,** or enough of it to be the only match. `--new` allows another. When a prototype is renamed, its folder is
  renamed the next time the command runs (`.prototype` holds its permanent ID).
- **Work made in the wrong place** moves in with `--from <path>`, which refuses anything Git holds. `--date` is for work made on another day.
- **Another tool can write here:** `pnpm cutting-room where <place>` makes a folder and prints it. Film's cuts and storyboards come this way.

It has no copy but this computer's own backup.

A cloud agent's computer is temporary, and so is a cutting room made there. Promote what's worth hearing or seeing before finishing: a
pull request's preview is how the person reviews it.

## The checks

`pnpm check` and `pnpm build`:

- **fail** when Git holds, or would take, a video or a sound, whatever its size: Git keeps every version for good.
- **warn** about folders with 5 MB or more that neither Git nor hosted media holds, including ones Git ignores and anything left in
  `node_modules/.cache` that isn't a tool's. It's on one computer only, so nobody's build stops for it.

A film's footage is left out: it stays beside its takes in `films/`, since it can be filmed again, until `--clear`
([Film](../film/README.md#where-files-go)).

## Implementation

`node/room.ts` has where things go, `node/view.ts` the page, `node/cli.ts` the command, `check.ts` the checks. The module uses the public API only.
