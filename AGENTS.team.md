# Team guidance

This is Patrick's personal studio, and it doubles as the lab for Design Studio ([itspatmorgan/design-studio](https://github.com/itspatmorgan/design-studio)).

- Bigger or more experimental Design Studio features start here, built and used with Patrick's real content, especially when testing them needs new content of his own.
- Prefer team-owned paths (`src/modules/`, `src/systems/`) for experiments so taking a new Design Studio release stays clean. Change upstream-owned paths only when the experiment needs it, and say so in the PR.
- Once an experiment holds up on real work, package it and propose it upstream as a Design Studio PR, generalized for the range of people and teams who use the open-source version: no Patrick-specific content, names, or settings.
- Not everything goes through the lab. Higher-certainty features are built directly in Design Studio, and platform bugs are fixed there first, then arrive here with the next release.

## Start from what Studio has

Anything Patrick will look at, read or edit is one of Studio's own elements, in the prototype it's about. Before building it, name the element it is:

| What it is | The element |
| --- | --- |
| Something with rounds to compare, pick or export: a finished film, a cover, a graphic | A **visual**, each round a version |
| A film while its pace is being worked out, or one to leave notes on | A **film** (`.otio`), which plays from its script ([Film](src/modules/film/README.md)). Its finished versions are a visual |
| Something to use, read or edit in place, such as a thread made of films | A **view** (`.tsx`), which saves through a [function](src/modules/functions/README.md) |
| Words | A **document** |
| Things side by side, or a flow | A **canvas** |
| Several that belong together | A **folder** in the prototype, which shows as a group |

- **When one nearly fits, extend it.** Add the format, type or option it's missing, in the module that owns it. Don't write an exception that says it doesn't apply here: that's how the films ended up outside Visuals.
- **A page, server or HTML file of its own is a sign to stop**, even to show something quickly, and so is improving one that's already there. A request to change a workaround is the moment to replace it.
- **If nothing fits**, say which elements you tried and what's missing, and ask Patrick before making a new kind of thing, such as a page a module adds to prototypes.

## Heavy files

Decide where a heavy file lives before making it ([Cutting room](src/modules/cutting-room/README.md)):

- **Experiments** (generated or recorded audio, video and images, test renders, iterations nobody browses) are made in the cutting room, outside the repository: `pnpm cutting-room <project> "<what>"` makes a folder and prints its path. Never in the repository, `node_modules/.cache`, or a session's temporary folder.
- **What a page uses, and every version people browse in the studio,** goes in the prototype's `hosted-media/`.
- **Video and sound never go in Git,** at any size; `pnpm check` fails on them. In the cloud too, upload them with `pnpm media push <file>`. If the media gateway can't be reached, try `NODE_USE_ENV_PROXY=1`, then stop and tell Patrick the environment needs access (Media's README, "A cloud agent"). Don't shrink a file to fit in Git, commit a stand-in, or leave its `media.json` changed by one.
- **What itspatmorgan.com shows**, from UADS or its own prototype, is hosted too, then released: run `pnpm shelf`, which needs no Cloudflare sign-in, and commit `media.json` ([Public shelf](src/modules/shelf/README.md)). Merging to `main` publishes it.
- **Originals** that can't be made again stay in Patrick's Google Drive, under `Projects/`. Copy from there; never move or change them.
- **A chosen piece** comes in with `pnpm cutting-room promote <file> --to <prototype>`, which uploads it and notes where it went. `pnpm cutting-room view <experiment> --open` shows Patrick the versions to choose from.
- **A film's** script lives in its prototype, in a `_film/` folder ([Film](src/modules/film/README.md)). Its footage, cuts and storyboards go to the cutting room by themselves.

## Lab changes to the platform

[`UPSTREAM.md`](UPSTREAM.md) lists every change this studio carries to upstream-owned paths, grouped into packages in the order to propose them, and what stays here. Read it before merging a Design Studio release, changing a platform file, or proposing something upstream, and update it in the same change.

Platform code, comments and documents name no team module (Screens, Film, Functions, Story, Public shelf, Cutting room) and nothing about Patrick's content. When the platform needs to know something a module decides, add a declaration to the module contract (`src/platform/context/modules.md`) instead of naming the module.

## PM Studio's own identity

PM Studio carries Design Studio's new mark (a braille D with a cursor, UADS's `StudioMark`), not Patrick's P, which is itspatmorgan.com's. It's in the navigation (`src/platform/app/shell/Logo.tsx`), hidden in Home's grid (`src/platform/app/pages/home/MarkGrid.tsx`), and in the browser icons, through the platform's documented swap points: `public/favicon.svg`, `favicon.ico` and `apple-touch-icon.png`, linked from `src/index.html` with `?v=4` so browsers that cached Design Studio's icon fetch the new one (raise it when the icon changes again). Center the mark on the square its pixels make and let the cursor hang out of it; centering its whole outline looks off. Its tile is dark with a light mark in light mode and light with a dark one in dark, like itspatmorgan.com's: the two marks tell them apart. Keep these when merging a Design Studio release. Design Studio's own product art (`public/brand/`, `public/images/design-studio-*`) is left as it is.
